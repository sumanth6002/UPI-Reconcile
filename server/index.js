const express = require("express"); //Load the Express package so I can use it in this file.

const app = express(); //express() creates an Express application which is stored in app

app.get("/", (req, res) => {
    res.json({
        message: "UPI Reconcile Backend is running"
    });
});
//app.get(...) means: "When an HTTP GET request comes in..."

app.post("/api/test", (req, res) => {
    res.json({
        message: "POST request received successfully"
    });
});

//(req, res) => { is the function Express will execute when that request arrives. req = request ,res = response
//res.send(...) means: "Send this response back to whoever made the request."

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});

//This tells the application: Start listening for HTTP requests on port 3000.