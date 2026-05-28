package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Priority string

const (
	Low    Priority = "low"
	Medium Priority = "medium"
	High   Priority = "high"
)

type Task struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Title       string             `bson:"title" json:"title" binding:"required"`
	Description string             `bson:"description" json:"description"`
	Priority    Priority           `bson:"priority" json:"priority" binding:"required,oneof=low medium high"`
	Category    string             `bson:"category" json:"category" binding:"required"`
	Completed   bool               `bson:"completed" json:"completed"`
	DueDate     *time.Time         `bson:"dueDate" json:"dueDate"`
	UserID      primitive.ObjectID `bson:"userId" json:"userId"`
	CreatedAt   time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt   time.Time          `bson:"updatedAt" json:"updatedAt"`
	Order       int                `bson:"order" json:"order"`
}
