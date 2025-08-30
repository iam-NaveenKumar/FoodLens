import "./header.css";
import gymicon from "../assets/gym.png";
import mainicon from "../assets/food.png"

function Header() {
  return (
    <div className="header">
      <img src={mainicon} alt="" className="main-icon" />

      <img src={gymicon} alt="" className="gym-icon" />
    </div>
  );
}

export default Header;
