import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './css/App.css'
import ProductManager from "./pages/ProductManager";
import Login from "./pages/Login";
import InventoryManager from "./pages/InventoryManager";
import MaterialManagement from "./pages/MaterialManagement";
import InventoryEntry from "./pages/InventoryMaterialManager";
import RecipeManager from "./pages/RecipeManager";
import RecipeMaterials from "./pages/RecipeMaterials";
import SimplexCalculator from "./pages/SimplexCalculator";

SimplexCalculator
function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/products" element={<ProductManager />} />
        <Route path="/inventories" element={<InventoryManager />} />
        <Route path="/inventories-entry/:inventoryId" element={<InventoryEntry />} />
        <Route path="/materials" element={<MaterialManagement />} />
        <Route path="/recipes" element={<RecipeManager />} />
        <Route path="/recipes-materials/:recipeId" element={<RecipeMaterials />} />
        <Route path="/simplex-calc" element={<SimplexCalculator />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
