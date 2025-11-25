import { useEffect, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import "../css/produto.css";
import api from "../utils/api.js";
import Header from "./components/Header.jsx";
import { useParams } from 'react-router-dom';

export default function InventoryEntry() {
  const { inventoryId } = useParams();

  // inventoryId vem como string, converta se precisar de número
  const id = parseInt(inventoryId);
  const [inventory, setInventory] = useState(inventoryId);
  const [materials, setMaterials] = useState([]);

  const [entries, setEntries] = useState([]);
  const [currentMaterial, setCurrentMaterial] = useState({})

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [entry, setEntry] = useState({
    material_id: "",
    quantity: "",
    unit_type: ""
  });

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    api.get(`/inventories`)
      .then(res => {
        const inv = res.data.find(i => i.id === Number(inventoryId));
        setInventory(inv);
      });

    api.get("/materials")
      .then(res => setMaterials(res.data));
  }, [inventoryId]);

  const filteredMaterials = materials.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openModal = () => {
    setEntry({ material_id: "", quantity: "", unit_type: "" });
    setIsDialogOpen(true);
  };

  const closeModal = () => setIsDialogOpen(false);

  const handleSelectMaterial = (materialId) => {
    const mat = materials.find(m => m.id === Number(materialId));

    setEntry({
      ...entry,
      material_id: Number(materialId),
      unit_type: mat?.unit_type || ""
    });
  };

  const handleAddEntry = () => {
    if (!entry.material_id || !entry.quantity) {
      alert("Preencha todos os campos");
      return;
    }

    // Monta o payload correto
    const payload = {
      material_id: entry.material_id,
      inventory_id: Number(inventoryId),
      quantity: Number(entry.quantity)
    };

    // Salva no backend
    api.post("/inventory-materials", payload)
      .then(res => {
        console.log("Entrada salva:", res.data);
      })
      .catch(err => console.error(err));

    // Dados para exibir na tabela local
    const mat = materials.find(m => m.id === Number(entry.material_id));

    setEntries(prev => [
      ...prev,
      {
        id: Date.now(),
        material_id: entry.material_id,
        material_name: mat.name,
        unit_type: mat.unit_type,
        quantity: entry.quantity
      }
    ]);

    closeModal();
  };

  return (
    <div className="pm-container">
      <Header />

      <main className="pm-main">
        <div className="pm-page-header">
          <div className="pm-title">
            <h1>Entrada de Materiais</h1>
            <p>Registre materiais entrando no estoque selecionado.</p>
          </div>

          <button className="pm-btn pm-btn-primary" onClick={openModal}>
            <Plus size={16} /> Nova Entrada
          </button>
        </div>

        {inventory && (
          <div className="pm-card" style={{ marginBottom: "2rem" }}>
            <div className="pm-card-header">
              <h2 className="pm-card-title">Estoque Selecionado</h2>
              <p className="pm-card-description">
                {inventory.name}
              </p>
            </div>
          </div>
        )}

        <div className="pm-card">
          <div className="pm-card-header">
            <div className="pm-toolbar">
              <div>
                <h2 className="pm-card-title">Entradas Registradas</h2>
                <p className="pm-card-description">{entries.length} itens</p>
              </div>

              <div className="pm-search-box">
                <Search className="pm-search-icon" size={16} />
                <input
                  type="search"
                  placeholder="Filtrar materiais..."
                  className="pm-input pm-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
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
                </tr>
              </thead>

              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ padding: "2rem", textAlign: "center" }}>
                      Nenhuma entrada registrada.
                    </td>
                  </tr>
                ) : (
                  entries.map((e) => (
                    <tr key={e.id}>
                      <td>{e.material_name}</td>
                      <td>{e.quantity}</td>
                      <td><span className="pm-badge">{e.unit_type}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {isDialogOpen && (
          <div className="pm-modal-overlay" onClick={closeModal}>
            <div className="pm-modal" onClick={(ev) => ev.stopPropagation()}>

              <div className="pm-modal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 className="pm-modal-title">Adicionar Entrada</h2>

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
                    onChange={(e) => handleSelectMaterial(e.target.value)}
                  >
                    <option value="">Selecione...</option>

                    {filteredMaterials.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} — ({m.unit_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pm-form-group">
                  <label className="pm-label">Quantidade</label>
                  <input
                    className="pm-input"
                    type="number"
                    step="0.0001"
                    value={entry.quantity}
                    onChange={(e) =>
                      setEntry({ ...entry, quantity: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-label">Unidade</label>
                  <input
                    className="pm-input"
                    value={entry.unit_type}
                    disabled
                  />
                </div>

              </div>

              <div className="pm-modal-footer">
                <button className="pm-btn pm-btn-outline" onClick={closeModal}>
                  Cancelar
                </button>

                <button className="pm-btn pm-btn-primary" onClick={handleAddEntry}>
                  Adicionar Entrada
                </button>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
