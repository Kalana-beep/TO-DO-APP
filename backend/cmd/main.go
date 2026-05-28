package main

import (
	"flowdo-backend/internal/config"
	"flowdo-backend/internal/database"
	"flowdo-backend/internal/routes"
	"log"
)

func main() {
	config.LoadConfig()
	database.ConnectDB()
	defer database.DisconnectDB()

	router := routes.SetupRouter()

	log.Printf("Server running on port %s", config.AppConfig.Port)
	if err := router.Run(":" + config.AppConfig.Port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
