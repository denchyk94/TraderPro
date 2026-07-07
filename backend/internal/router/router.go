package router

import (
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/traderpro/backend/internal/cache"
	"github.com/traderpro/backend/internal/handlers"
	"github.com/traderpro/backend/internal/services"
)

func Setup() *gin.Engine {
	r := gin.Default()

	// CORS
	allowedOrigins := []string{"http://localhost:5173", "http://localhost:5174", "http://localhost:3000"}
	if env := os.Getenv("ALLOWED_ORIGINS"); env != "" {
		allowedOrigins = strings.Split(env, ",")
	}
	r.Use(cors.New(cors.Config{
		AllowOrigins:     allowedOrigins,
		AllowMethods:     []string{http.MethodGet, http.MethodOptions},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
		MaxAge:           12 * time.Hour,
	}))

	// Shared dependencies
	appCache := cache.New()
	frankfurterSvc := services.NewFrankfurterService()
	alphaVantageSvc := services.NewAlphaVantageService()

	// Handlers
	currencyH := handlers.NewCurrencyHandler(frankfurterSvc, appCache)
	commodityH := handlers.NewCommodityHandler(alphaVantageSvc, appCache)
	bondH := handlers.NewBondHandler(alphaVantageSvc, appCache)

	v1 := r.Group("/api/v1")
	{
		v1.GET("/health", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"status": "ok", "version": "1.0.0"})
		})

		// Currencies (Frankfurter – free, no key needed)
		cur := v1.Group("/currencies")
		cur.GET("/rates", currencyH.GetRates)
		cur.GET("/history", currencyH.GetHistory)
		cur.GET("/list", currencyH.GetList)

		// Commodities (Alpha Vantage)
		com := v1.Group("/commodities")
		com.GET("", commodityH.GetAll)
		com.GET("/:symbol/history", commodityH.GetHistory)

		// Bonds / Treasury yields (Alpha Vantage)
		bonds := v1.Group("/bonds")
		bonds.GET("/treasuries", bondH.GetTreasuries)
		bonds.GET("/:maturity/history", bondH.GetHistory)
	}

	return r
}
