import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X
} from "lucide-react";
import "../css/produto.css";
import { Link } from 'react-router-dom';
import api from "../utils/api.js";
import Header from "./components/Header.jsx";

export default function RecipeManager() {
  const [recipes, setRecipes] = useState([]);
  const [products, setProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  // Load data
  useEffect(() => {
    api.get("/recipes")
      .then((res) => setRecipes(res.data))
      .catch(console.error);

    api.get("/products")
      .then((res) => setProducts(res.data))
      .catch(console.error);
  }, []);

  // Save
  const handleSave = () => {
    api.post("/recipes", currentRecipe)
      .then((res) => {
        setRecipes((prev) => [...prev, res.data.data]);
      })
      .catch(console.error);

    setIsDialogOpen(false);
    resetForm();
  };

  // Update
  const handleUpdate = () => {
    api.put("/recipes", currentRecipe)
      .then((res) => {
        const updated = res.data.data;

        setRecipes((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r))
        );

        setIsDialogOpen(false);
        resetForm();
      })
      .catch(console.error);
  };

  // Delete
  const handleDelete = (id) => {
    api.delete(`/recipes/${id}`)
      .then(() => {
        setRecipes((prev) => prev.filter((r) => r.id !== id));
      })
      .catch(console.error);
  };

  const handleEdit = (recipe) => {
    setCurrentRecipe({ ...recipe });
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setCurrentRecipe({});
    setIsEditing(false);
  };

  const filteredRecipes = recipes.filter((r) =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pm-container">
      <Header />

      <main className="pm-main">
        {/* Header */}
        <div className="pm-page-header">
          <div className="pm-title">
            <h1>Receitas</h1>
            <p>Gerencie as fichas técnicas e processos de produção.</p>
          </div>

          <button
            className="pm-btn pm-btn-primary"
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            <Plus size={16} /> Nova Receita
          </button>
        </div>

        {/* List */}
        <div className="pm-card">
          <div className="pm-card-header">
            <div className="pm-toolbar">
              <div>
                <h2 className="pm-card-title">Lista de Receitas</h2>
                <p className="pm-card-description">
                  {filteredRecipes.length} receitas cadastradas
                </p>
              </div>

              <div className="pm-search-box">
                <Search className="pm-search-icon" size={16} />
                <input
                  type="search"
                  placeholder="Buscar receitas..."
                  className="pm-input pm-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="pm-table-container">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Nome / Descrição</th>
                  <th>Produto Final</th>
                  <th>Duração</th>
                  <th style={{ textAlign: "center" }}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecipes.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: "2rem" }}>
                      Nenhuma receita encontrada.
                    </td>
                  </tr>
                ) : (
                  filteredRecipes.map((recipe) => {
                    const prod = products.find(
                      (p) => p.id === recipe.product_id
                    );

                    return (
                      <tr key={recipe.id}>
                        <td>
                          <div className="font-medium">
                            <Link to={`/recipes-materials/${recipe.id}`}>{recipe.name}</Link>
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.875rem" }}>
                            {recipe.description}
                          </div>
                        </td>

                        <td>{prod?.name || "—"}</td>

                        <td>{recipe.production_duration} min</td>

                        <td style={{ textAlign: "center" }}>
                          <button
                            className="pm-btn pm-btn-ghost pm-btn-sm"
                            onClick={() => handleEdit(recipe)}
                          >
                            <Pencil size={14} /> Editar
                          </button>

                          <button
                            className="pm-btn pm-btn-danger pm-btn-sm"
                            onClick={() => handleDelete(recipe.id)}
                          >
                            <Trash2 size={14} /> Excluir
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {isDialogOpen && (
          <div className="pm-modal-overlay" onClick={() => setIsDialogOpen(false)}>
            <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
              <div className="pm-modal-header">
                <h2 className="pm-modal-title">
                  {isEditing ? "Editar Receita" : "Nova Receita"}
                </h2>

                <button
                  className="pm-btn pm-btn-ghost"
                  onClick={() => setIsDialogOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="pm-modal-body">
                {/* Nome */}
                <div className="pm-form-group">
                  <label className="pm-label">Nome</label>
                  <input
                    className="pm-input"
                    value={currentRecipe.name || ""}
                    onChange={(e) =>
                      setCurrentRecipe({ ...currentRecipe, name: e.target.value })
                    }
                    placeholder="Ex: Massa de Pizza"
                  />
                </div>

                {/* Produto (FK) */}
                <div className="pm-form-group">
                  <label className="pm-label">Produto Final</label>
                  <select
                    className="pm-select"
                    value={currentRecipe.product_id || ""}
                    onChange={(e) =>
                      setCurrentRecipe({
                        ...currentRecipe,
                        product_id: Number(e.target.value)
                      })
                    }
                  >
                    <option value="">Selecione...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Descrição */}
                <div className="pm-form-group">
                  <label className="pm-label">Descrição</label>
                  <textarea
                    className="pm-textarea"
                    value={currentRecipe.description || ""}
                    onChange={(e) =>
                      setCurrentRecipe({
                        ...currentRecipe,
                        description: e.target.value
                      })
                    }
                  />
                </div>

                {/* Duração */}
                <div className="pm-form-group">
                  <label className="pm-label">Duração (min)</label>
                  <input
                    className="pm-input"
                    type="number"
                    value={currentRecipe.production_duration || ""}
                    onChange={(e) =>
                      setCurrentRecipe({
                        ...currentRecipe,
                        production_duration: Number(e.target.value)
                      })
                    }
                    placeholder="Ex: 45"
                  />
                </div>
              </div>

              <div className="pm-modal-footer">
                <button
                  className="pm-btn pm-btn-outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancelar
                </button>

                <button
                  className="pm-btn pm-btn-primary"
                  onClick={isEditing ? handleUpdate : handleSave}
                >
                  {isEditing ? "Salvar alterações" : "Criar receita"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
