import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import "./index.css";

function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <Home />
      </main>
      <Footer />
    </div>
  );
}

export default App;
