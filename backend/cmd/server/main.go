package main

import (
	"log"
	"os"

	"github.com/joho/godotenv"
	"github.com/traderpro/backend/internal/router"
)

func main() {
	// Load .env file if present (ignored when running in containers / production)
	_ = godotenv.Load()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	r := router.Setup()
	log.Printf("TraderPro API listening on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
