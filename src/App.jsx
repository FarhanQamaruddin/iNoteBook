import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./components/About";
import NoteState from "./context/notes/NoteState";
import Alert from "./components/Alert";
import Login from "./components/Login";
import Signup from "./components/Signup";
import React, {useState} from "react";

function App() {
  const [alert, setAlert] = useState(null);

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => {
      setAlert(null);
    }, 3000);
  };

  return (
    <>
      <NoteState>
        <Router>
          {/* Navbar yahan rahegi */}
          <Navbar />
          
          {/* Alert component */}
          <Alert alert={alert} />

          {/* Yahan humne Tailwind classes add ki hain test karne ke liye */}
          {/* <div className="bg-slate-50 min-h-screen text-slate-800"> */}
            <div className="container mx-auto px-4 py-4">
              <Routes>
                <Route exact path="/" element={<Home showAlert={showAlert} />} />
                <Route exact path="/about" element={<About />} />
                <Route exact path="/login" element={<Login showAlert={showAlert} />} />
                <Route exact path="/signup" element={<Signup showAlert={showAlert} />} />
              </Routes>
            </div>
          {/* </div> */}
        </Router>
      </NoteState>
    </>
  );
}

export default App;