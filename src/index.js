import app from "./app.js";

const PORT = 3000;
const hostName = "0.0.0.0";

app.listen(PORT, hostName, () => console.log("server started on: http://" + hostName + ":" + PORT));