package handlers

import (
	"flowdo-backend/internal/database"
	"flowdo-backend/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func GetTasks(c *gin.Context) {
	userID := c.GetString("userId")
	objUserID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	collection := database.GetCollection("tasks")
	ctx := c.Request.Context()

	filter := bson.M{"userId": objUserID}
	if category := c.Query("category"); category != "" {
		filter["category"] = category
	}
	if completed := c.Query("completed"); completed != "" {
		completedBool := completed == "true"
		filter["completed"] = completedBool
	}
	if priority := c.Query("priority"); priority != "" {
		filter["priority"] = priority
	}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"title": bson.M{"$regex": search, "$options": "i"}},
			{"description": bson.M{"$regex": search, "$options": "i"}},
		}
	}

	sortBy := c.DefaultQuery("sort", "createdAt")
	sortOrder := 1
	if c.Query("order") == "desc" {
		sortOrder = -1
	}
	findOptions := options.Find().SetSort(bson.D{{Key: sortBy, Value: sortOrder}})

	cursor, err := collection.Find(ctx, filter, findOptions)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tasks"})
		return
	}
	defer cursor.Close(ctx)

	var tasks []models.Task
	if err := cursor.All(ctx, &tasks); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode tasks"})
		return
	}
	if tasks == nil {
		tasks = []models.Task{}
	}
	c.JSON(http.StatusOK, tasks)
}

func CreateTask(c *gin.Context) {
	userID := c.GetString("userId")
	objUserID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var input struct {
		Title       string          `json:"title" binding:"required"`
		Description string          `json:"description"`
		Priority    models.Priority `json:"priority" binding:"required,oneof=low medium high"`
		Category    string          `json:"category" binding:"required"`
		DueDate     string          `json:"dueDate"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var dueDatePtr *time.Time
	if input.DueDate != "" {
		parsed, err := time.Parse(time.RFC3339, input.DueDate)
		if err != nil {
			parsed, err = time.Parse("2006-01-02", input.DueDate)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid due date format"})
				return
			}
		}
		dueDatePtr = &parsed
	}

	collection := database.GetCollection("tasks")
	ctx := c.Request.Context()

	var lastTask models.Task
	opts := options.FindOne().SetSort(bson.D{{Key: "order", Value: -1}})
	err = collection.FindOne(ctx, bson.M{"userId": objUserID}, opts).Decode(&lastTask)
	order := 0
	if err == nil {
		order = lastTask.Order + 1
	}

	task := models.Task{
		ID:          primitive.NewObjectID(),
		Title:       input.Title,
		Description: input.Description,
		Priority:    input.Priority,
		Category:    input.Category,
		Completed:   false,
		DueDate:     dueDatePtr,
		UserID:      objUserID,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		Order:       order,
	}

	_, err = collection.InsertOne(ctx, task)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create task"})
		return
	}
	c.JSON(http.StatusCreated, task)
}

func UpdateTask(c *gin.Context) {
	userID := c.GetString("userId")
	objUserID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	taskID := c.Param("id")
	objTaskID, err := primitive.ObjectIDFromHex(taskID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid task ID"})
		return
	}

	var input struct {
		Title       string          `json:"title" binding:"required"`
		Description string          `json:"description"`
		Priority    models.Priority `json:"priority" binding:"required,oneof=low medium high"`
		Category    string          `json:"category" binding:"required"`
		DueDate     string          `json:"dueDate"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var dueDatePtr *time.Time
	if input.DueDate != "" {
		parsed, err := time.Parse(time.RFC3339, input.DueDate)
		if err != nil {
			parsed, err = time.Parse("2006-01-02", input.DueDate)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid due date format"})
				return
			}
		}
		dueDatePtr = &parsed
	}

	collection := database.GetCollection("tasks")
	ctx := c.Request.Context()

	filter := bson.M{"_id": objTaskID, "userId": objUserID}
	update := bson.M{
		"$set": bson.M{
			"title":       input.Title,
			"description": input.Description,
			"priority":    input.Priority,
			"category":    input.Category,
			"dueDate":     dueDatePtr,
			"updatedAt":   time.Now(),
		},
	}

	result, err := collection.UpdateOne(ctx, filter, update)
	if err != nil || result.MatchedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}

	var updatedTask models.Task
	collection.FindOne(ctx, filter).Decode(&updatedTask)
	c.JSON(http.StatusOK, updatedTask)
}

func DeleteTask(c *gin.Context) {
	userID := c.GetString("userId")
	objUserID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	taskID := c.Param("id")
	objTaskID, err := primitive.ObjectIDFromHex(taskID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid task ID"})
		return
	}

	collection := database.GetCollection("tasks")
	ctx := c.Request.Context()

	filter := bson.M{"_id": objTaskID, "userId": objUserID}
	result, err := collection.DeleteOne(ctx, filter)
	if err != nil || result.DeletedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Task deleted successfully"})
}

func ToggleComplete(c *gin.Context) {
	userID := c.GetString("userId")
	objUserID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	taskID := c.Param("id")
	objTaskID, err := primitive.ObjectIDFromHex(taskID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid task ID"})
		return
	}

	collection := database.GetCollection("tasks")
	ctx := c.Request.Context()

	filter := bson.M{"_id": objTaskID, "userId": objUserID}
	var task models.Task
	err = collection.FindOne(ctx, filter).Decode(&task)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to find task"})
		}
		return
	}

	newStatus := !task.Completed
	update := bson.M{"$set": bson.M{"completed": newStatus, "updatedAt": time.Now()}}
	_, err = collection.UpdateOne(ctx, filter, update)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update task"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":   "Task toggled successfully",
		"completed": newStatus,
	})
}

func UpdateTaskOrder(c *gin.Context) {
	userID := c.GetString("userId")
	objUserID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var orderData struct {
		Tasks []struct {
			ID    string `json:"id"`
			Order int    `json:"order"`
		} `json:"tasks"`
	}
	if err := c.ShouldBindJSON(&orderData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	collection := database.GetCollection("tasks")
	ctx := c.Request.Context()

	for _, t := range orderData.Tasks {
		objTaskID, err := primitive.ObjectIDFromHex(t.ID)
		if err != nil {
			continue
		}
		filter := bson.M{"_id": objTaskID, "userId": objUserID}
		update := bson.M{"$set": bson.M{"order": t.Order}}
		_, err = collection.UpdateOne(ctx, filter, update)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order"})
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"message": "Order updated"})
}
