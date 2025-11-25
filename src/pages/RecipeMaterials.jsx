import { useEffect, useState } from "react";
import { Plus, Search, X, Pencil, Trash2 } from "lucide-react";
import "../css/produto.css";
import api from "../utils/api.js";
import Header from "./components/Header.jsx";
import { useParams } from "react-router-dom";

export default function RecipeMaterials() {
  const { recipeId } = useParams();
  const recipe_id = Number(recipeId);

  const [recipe, setRecipe] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [recipeMaterials, setRecipeMaterials] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [entry, setEntry] = useState({
    id: null,
    material_id: "",
    quantity_required: "",
    unit_type: "UN"
  });

  const UNIT_TYPES = [
    { value: "UN", label: "Unidade" },
    { value: "KG", label: "Quilo" },
    { value: "G", label: "Grama" },
    { value: "L", label: "Litro" },
    { value: "ML", label: "Mililitro" }
  ];

  useEffect(() => {
    if (!recipe_id) return;

    const fetchData = async () => {
      try {
        const materialsRes = await api.get("/materials");
        setMaterials(materialsRes.data);

        const recipeRes = await api.get(`/recipes/${recipe_id}`);
        setRecipe(recipeRes.data);

        const recipeMaterialsRes = await api.get(`/recipe-materials/${recipe_id}`);
        
        const recipeData = recipeMaterialsRes.data.data;
        console.log(recipeData.materials)
        console.log(recipeMaterials)
        // const materialsArray = recipeData.materials || [];
        
        // console.log('Materials da receita:', materialsArray);
        setRecipeMaterials(recipeData.materials);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        setRecipeMaterials([]);
      }
    };

    fetchData();
  }, [recipe_id]);

  const filteredRecipeMaterials = Array.isArray(recipeMaterials) 
    ? recipeMaterials.filter(e => e.material_name?.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  const openModal = () => {
    setEntry({
      id: null,
      material_id: "",
      quantity_required: "",
      unit_type: "UN"
    });
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const closeModal = () => setIsDialogOpen(false);

  const handleSelectMaterial = (materialId) => {
    const mat = materials.find(m => m.id === Number(materialId));
    setEntry({
      ...entry,
      material_id: Number(materialId),
      unit_type: mat?.unit_type || "UN"
    });
  };

  const handleSave = () => {
    if (!entry.material_id || !entry.quantity_required) {
      alert("Preencha todos os campos.");
      return;
    }

    const payload = {
      recipe_id,
      material_id: entry.material_id,
      quantity_required: Number(entry.quantity_required),
      unit_type: entry.unit_type
    };

    api.post("/recipe-materials", payload)
      .then(res => {
        const saved = res.data.data;
        const mat = materials.find(m => m.id === saved.material_id);

        setRecipeMaterials(prev => [
          ...prev,
          { ...saved, material_name: mat?.name }
        ]);

        closeModal();
      })
      .catch(console.error);
  };

  const handleEdit = (item) => {
    setEntry({ ...item });
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleUpdate = () => {
    const payload = {
      id: entry.id,
      recipe_id,
      material_id: entry.material_id,
      quantity_required: Number(entry.quantity_required),
      unit_type: entry.unit_type
    };

    api.put("/recipe-materials", payload)
      .then(res => {
        const updated = res.data.data;
        const mat = materials.find(m => m.id === updated.material_id);

        setRecipeMaterials(prev =>
          prev.map(e => e.id === updated.id ? { ...updated, material_name: mat?.name } : e)
        );

        closeModal();
      })
      .catch(console.error);
  };

  const handleDelete = (id) => {
    api.delete(`/recipe-materials/${id}`)
      .then(() => {
        setRecipeMaterials(prev => prev.filter(e => e.id !== id));
      })
      .catch(console.error);
  };

  return (
    <div className="pm-container">
      <Header />

      <main className="pm-main">
        <div className="pm-page-header">
          <div className="pm-title">
            <h1>Materiais da Receita</h1>
            <p>Gerencie os ingredientes usados na receita.</p>
          </div>

          <button className="pm-btn pm-btn-primary" onClick={openModal}>
            <Plus size={16} /> Adicionar Material
          </button>
        </div>

        {recipe && (
          <div className="pm-card" style={{ marginBottom: "2rem" }}>
            <div className="pm-card-header">
              <h2 className="pm-card-title">Receita Selecionada</h2>
              <p className="pm-card-description">{recipe.name}</p>
            </div>
          </div>
        )}

        <div className="pm-card">
          <div className="pm-card-header">
            <div className="pm-toolbar">
              <div>
                <h2 className="pm-card-title">Ingredientes</h2>
                <p className="pm-card-description">{filteredRecipeMaterials.length} itens</p>
              </div>

              <div className="pm-search-box">
                <Search className="pm-search-icon" size={16} />
                <input
                  type="search"
                  placeholder="Filtrar materiais..."
                  className="pm-input pm-search-input"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pm-table-container">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Quantidade</th>
                  <th>Unidade</th>
                  <th style={{ textAlign: "center" }}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {recipeMaterials.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: "2rem", textAlign: "center" }}>
                      Nenhum material cadastrado.
                    </td>
                  </tr>
                ) : (
                  recipeMaterials.map(item => (
                    <tr key={item.id}>
                      <td>{item.name || 'N/A'}</td>
                      <td>{Number(item.quantity_required).toFixed(2)}</td>
                      <td><span className="pm-badge">{item.unit_type}</span></td>
                      <td style={{ textAlign: "center" }}>
                        <button 
                          className="pm-btn pm-btn-ghost pm-btn-sm" 
                          onClick={() => handleEdit(item)}
                        >
                          <Pencil size={14} /> Editar
                        </button>
                        <button 
                          className="pm-btn pm-btn-danger pm-btn-sm" 
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 size={14} /> Excluir
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {isDialogOpen && (
          <div className="pm-modal-overlay" onClick={closeModal}>
            <div className="pm-modal" onClick={e => e.stopPropagation()}>
              <div className="pm-modal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 className="pm-modal-title">
                  {isEditing ? "Editar Material" : "Adicionar Material"}
                </h2>

                <button className="pm-btn pm-btn-ghost" onClick={closeModal}>
                  <X size={20} />
                </button>
              </div>

              <div className="pm-modal-body">
                <div className="pm-form-group">
                  <label className="pm-label">Material</label>
                  <select
                    className="pm-select"
                    value={entry.material_id}
                    onChange={e => handleSelectMaterial(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} — ({m.unit_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pm-form-group">
                  <label className="pm-label">Quantidade Necessária</label>
                  <input
                    className="pm-input"
                    type="number"
                    step="0.0001"
                    value={entry.quantity_required}
                    onChange={e => setEntry({ ...entry, quantity_required: e.target.value })}
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-label">Unidade</label>
                  <select
                    className="pm-select"
                    value={entry.unit_type}
                    onChange={e => setEntry({ ...entry, unit_type: e.target.value })}
                  >
                    {UNIT_TYPES.map(t => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pm-modal-footer">
                <button className="pm-btn pm-btn-outline" onClick={closeModal}>
                  Cancelar
                </button>

                <button className="pm-btn pm-btn-primary" onClick={isEditing ? handleUpdate : handleSave}>
                  {isEditing ? "Salvar Alterações" : "Adicionar Material"}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}