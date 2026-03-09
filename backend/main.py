from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, trip, data, booking, chat, settings

app = FastAPI(title="RoboTour API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(trip.router)
app.include_router(data.router)
app.include_router(booking.router)
app.include_router(chat.router)
app.include_router(settings.router)

@app.get("/")
async def root():
    return {"message": "RoboTour API - AI Travel Companion"}

@app.get("/api/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

