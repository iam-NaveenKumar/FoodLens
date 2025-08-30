import React, { useState, useEffect } from "react";
import axios from "axios";
import { LocalNotifications } from "@capacitor/local-notifications";
import "./home.css";
import deleteIcon from "../assets/bin.png";

function Home() {
  const [foodInput, setFoodInput] = useState("");
  const [foodList, setFoodList] = useState([]);
  const [totalCalories, setTotalCalories] = useState(0);
  const [totalProtein, setTotalProtein] = useState(0);

  // ✅ Request permission for notifications
  useEffect(() => {
    LocalNotifications.requestPermissions();
  }, []);

  // ✅ Add food from Nutritionix API
  const handleAddFood = async () => {
    const API_ID = "ff9d3d52";
    const API_KEY = "b4fd6268afb15c18077699664015e8c0";
    const API_URL = "https://trackapi.nutritionix.com/v2/natural/nutrients";

    try {
      const response = await axios.post(
        API_URL,
        { query: foodInput },
        {
          headers: {
            "x-app-id": API_ID,
            "x-app-key": API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      const newFoods = response.data.foods.map((food) => ({
        name: food.food_name,
        calories: food.nf_calories,
        protein: food.nf_protein,
      }));

      setFoodList([...foodList, ...newFoods]);
      setFoodInput("");
    } catch (error) {
      alert("Failed to fetch food data.");
    }
  };

  // ✅ Delete food
  const handleDelete = (index) => {
    setFoodList(foodList.filter((_, i) => i !== index));
  };

  // ✅ Recalculate totals
  useEffect(() => {
    const calories = foodList.reduce((sum, food) => sum + food.calories, 0);
    const protein = foodList.reduce((sum, food) => sum + food.protein, 0);
    setTotalCalories(calories);
    setTotalProtein(protein);
  }, [foodList]);

  // ✅ Send notification function
  const sendNotification = async (
    title = "Nutrition Tracker Update",
    body = `Protein: ${totalProtein.toFixed(2)}g | Calories: ${totalCalories.toFixed(2)} kcal`
  ) => {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: Date.now(),
          title,
          body,
          schedule: { at: new Date(Date.now() + 1000) }, // deliver after 1s
        },
      ],
    });
  };

  // ✅ Hourly notifications
  useEffect(() => {
    const hourly = setInterval(() => {
      sendNotification();
    }, 60 * 60 * 1000); // every 1 hour

    return () => clearInterval(hourly);
  }, [totalProtein, totalCalories]);

  // ✅ Reset at midnight
  useEffect(() => {
    const checkMidnight = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 0 && now.getMinutes() === 0) {
        setFoodList([]);
        setTotalCalories(0);
        setTotalProtein(0);
        sendNotification("Day Reset ✅", "All totals cleared for a new day!");
      }
    }, 60 * 1000); // check every 1 min

    return () => clearInterval(checkMidnight);
  }, []);

  return (
    <div className="container">
      <h1>Nutrition Tracker</h1>

      {/* Input + Button */}
      <input
        type="text"
        value={foodInput}
        onChange={(e) => setFoodInput(e.target.value)}
        placeholder="e.g., 3 almonds, 2 dates"
      />
      <button className="add-btn" onClick={handleAddFood}>
        Add
      </button>

      <hr />

      {/* Food List */}
      <h2>Added Foods :</h2>
      <ul>
        {foodList.map((food, index) => (
          <li key={index}>
            <strong>{food.name}</strong>: {food.calories.toFixed(2)} kcal,{" "}
            {food.protein.toFixed(2)} g protein
            <button className="delete-btn" onClick={() => handleDelete(index)}>
              <img src={deleteIcon} alt="Delete" className="delete-icon" />
            </button>
          </li>
        ))}
      </ul>

      {/* Totals */}
      <h2>Totals</h2>
      <p>Total Calories: {totalCalories.toFixed(2)} kcal</p>
      <p>Total Protein: {totalProtein.toFixed(2)} g</p>
    </div>
  );
}

export default Home;
