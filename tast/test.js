const API_BASE_URL = 'http://localhost:3000/trip';
const responseDiv = document.getElementById('response');

// Helper function to display response
function displayResponse(data) {
    responseDiv.textContent = JSON.stringify(data, null, 2);
}


// Get All Trips
document.getElementById('getAllTrips').addEventListener('click', async () => {
    try {
        const response = await fetch(API_BASE_URL, {
          headers: {
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6IkFqLk0iLCJpYXQiOjE3Nzc1MzIxMTIsImV4cCI6MTc4MDEyNDExMiwiaXNzIjoiQ1MtTVNVIn0.thDPk79uw4YYCZDCFdDJaFWr-n2UIxgW5oZzjhSB2kM`,
          },
        });
        const data = await response.json();
        displayResponse(data);
    } catch (error) {
        displayResponse({ error: error.message });
    }
});