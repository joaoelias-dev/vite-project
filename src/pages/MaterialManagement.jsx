import { useState, useEffect } from "react"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  LayoutDashboard,
  BarChart3,
  Settings,
  X,
} from "lucide-react"

import "../css/produto.css"
import api from "../utils/api.js"
import Header from "./components/Header.jsx"

const UNIT_TYPES = [
  { value: "UN", label: "Unidade" },
  { value: "KG", label: "Quilo" },
  { value: "G", label: "Grama" },
  { value: "L", label: "Litro" },
  { value: "ML", label: "Mililitro" },
]

export default function MaterialManager() {
  const [materials, setMaterials] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentMaterial, setCurrentMaterial] = useState({})
  const [isEditing, setIsEditing] = useState(false)

  // Carregar materiais ao iniciar
  useEffect(() => {
    api.get("/materials")
      .then(res => setMaterials(res.data))
      .catch(err => console.error(err))
  }, [])

  // CREATE
  const handleSave = () => {
    api.post("/materials", currentMaterial)
      .then(res => {
        setMaterials(prev => [...prev, res.data.data])
      })
      .catch(err => console.error(err))

    resetAndClose()
  }

  // UPDATE
  const handleUpdate = () => {
    api.put("/materials", currentMaterial)
      .then(res => {
        const updated = res.data.data

        setMaterials(prev =>
          prev.map(m => (m.id === updated.id ? updated : m))
        )
      })
      .catch(err => console.error(err))

    resetAndClose()
  }

  const handleEdit = (material) => {
    setCurrentMaterial({ ...material })
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const handleDelete = (id) => {
    api.delete(`/materials/${id}`)
      .then(() => {
        setMaterials(prev => prev.filter(m => m.id !== id))
      })
      .catch(err => console.error(err))
  }

  const resetAndClose = () => {
    setCurrentMaterial({})
    setIsEditing(false)
    setIsDialogOpen(false)
  }

  const filteredMaterials = materials.filter(material =>
    material.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="pm-container">
      <Header />

      <main className="pm-main">
        <div className="pm-page-header">
          <div className="pm-title">
            <h1>Materiais</h1>
            <p>Gerencie seus insumos, matérias-primas e unidades.</p>
          </div>
          <button
            className="pm-btn pm-btn-primary"
            onClick={() => {
              setCurrentMaterial({})
              setIsEditing(false)
              setIsDialogOpen(true)
            }}
          >
            <Plus size={16} /> Novo Material
          </button>
        </div>

        <div className="pm-card">
          <div className="pm-card-header">
            <div className="pm-toolbar">
              <div>
                <h2 className="pm-card-title">Lista de Materiais</h2>
                <p className="pm-card-description">
                  Mostrando {filteredMaterials.length} materiais cadastrados.
                </p>
              </div>

              <div className="pm-search-box">
                <Search className="pm-search-icon" size={16} />
                <input
                  type="search"
                  placeholder="Buscar materiais..."
                  className="pm-input pm-search-input"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* TABELA */}
          <div className="pm-table-container">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Nome / Descrição</th>
                  <th>Unidade</th>
                  <th style={{ textAlign: "center" }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaterials.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center", padding: "2rem" }}>
                      Nenhum material encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredMaterials.map(material => (
                    <tr key={material.id}>
                      <td>
                        <div className="font-medium">{material.name}</div>
                        <div className="text-muted" style={{ fontSize: "0.875rem" }}>
                          {material.description}
                        </div>
                      </td>
                      <td>
                        <span className="pm-badge">{material.unit_type}</span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <button
                          className="pm-btn pm-btn-ghost pm-btn-sm"
                          onClick={() => handleEdit(material)}
                        >
                          <Pencil size={14} /> Editar
                        </button>
                        <button
                          className="pm-btn pm-btn-danger pm-btn-sm"
                          onClick={() => handleDelete(material.id)}
                        >
                          <Trash2 size={14} /> Excluir
                        </button>
                      </td>
                    </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>

        {/* DIALOG / MODAL */}
        {isDialogOpen && (
          <div className="pm-modal-overlay" onClick={() => setIsDialogOpen(false)}>
            <div className="pm-modal" onClick={e => e.stopPropagation()}>
              <div className="pm-modal-header">
                <h2 className="pm-modal-title">
                  {isEditing ? "Editar Material" : "Novo Material"}
                </h2>
                <button className="pm-btn pm-btn-ghost" onClick={resetAndClose}>
                  <X size={20} />
                </button>
              </div>
              

              <div className="pm-modal-body">
                <div className="pm-form-group">
                  <label className="pm-label">Nome</label>
                  <input
                    className="pm-input"
                    value={currentMaterial.name || ""}
                    onChange={e =>
                      setCurrentMaterial({ ...currentMaterial, name: e.target.value })
                    }
                    placeholder="Ex: Farinha de trigo"
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-label">Descrição</label>
                  <textarea
                    className="pm-textarea"
                    value={currentMaterial.description || ""}
                    onChange={e =>
                      setCurrentMaterial({ ...currentMaterial, description: e.target.value })
                    }
                    placeholder="Detalhes do material"
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-label">Unidade</label>
                  <select
                    className="pm-select"
                    value={currentMaterial.unit_type}
                    onChange={e =>
                      setCurrentMaterial({ ...currentMaterial, unit_type: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Selecione...
                    </option>
                    {UNIT_TYPES.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label} ({type.value})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pm-modal-footer">
                <button className="pm-btn pm-btn-outline" onClick={resetAndClose}>
                  Cancelar
                </button>
                <button
                  className="pm-btn pm-btn-primary"
                  onClick={isEditing ? handleUpdate : handleSave}
                >
                  {isEditing ? "Salvar Alterações" : "Criar Material"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
