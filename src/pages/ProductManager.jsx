import { useState } from "react"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  LayoutDashboard,
  BarChart3,
  Settings,
  MoreHorizontal,
  X,
} from "lucide-react"
import "../css/produto.css"
import { useEffect } from "react"
import api from "../utils/api.js"
import Header from "./components/Header.jsx";

const UNIT_TYPES = [
  { value: "UN", label: "Unidade" },
  { value: "KG", label: "Quilo" },
  { value: "L", label: "Litro" },
  { value: "M", label: "Metro" },
]

export default function ProductManager() {
  // State
  const [products, setProducts] = useState([])

  useEffect(() => {
    api.get("/products")
    .then(response => {
      setProducts(response.data);
    })
    .catch(err => console.error(err));
  }, []);

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentProduct, setCurrentProduct] = useState({})
  const [isEditing, setIsEditing] = useState(false)

  // Handlers
  const handleSave = () => {
    api.post("/products", currentProduct)
    .then(res => {
      setProducts(prev => [...prev, res.data.data]);
    })
    .catch(err => console.log(err));
    
    setIsDialogOpen(false);
    resetForm();
  }

  const handleUpdate = () => {
    api.put("/products", currentProduct)
      .then(res => {
        const updatedProduct = res.data.data;

        // Atualiza apenas 1 item na lista
        setProducts(prev =>
          prev.map(p =>
            p.id === updatedProduct.id ? updatedProduct : p
          )
        );

        setIsDialogOpen(false);
        resetForm();
      })
      .catch(err => console.log(err));
  };

  const handleEdit = (product) => {
    setCurrentProduct({ ...product })
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const handleDelete = (id) => {
    api.delete(`/products/${id}`)
      .then(() => {
        setProducts(prev => prev.filter(p => p.id !== id));
      })
      .catch(err => console.error(err));
  };

  const resetForm = () => {
    setCurrentProduct({})
    setIsEditing(false)
  }

  const filteredProducts = products.filter((product) => product.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="pm-container">
      {/* Header Navigation */}
      <Header/>

      <main className="pm-main">
        <div className="pm-page-header">
          <div className="pm-title">
            <h1>Produtos</h1>
            <p>Gerencie seu catálogo de produtos, preços e estoque.</p>
          </div>
          <button
            className="pm-btn pm-btn-primary"
            onClick={() => {
              resetForm()
              setIsDialogOpen(true)
            }}
          >
            <Plus size={16} /> Novo Produto
          </button>
        </div>

        <div className="pm-card">
          <div className="pm-card-header">
            <div className="pm-toolbar">
              <div>
                <h2 className="pm-card-title">Catálogo</h2>
                <p className="pm-card-description">Mostrando {/*filteredProducts.length*/} produtos cadastrados.</p>
              </div>
              <div className="pm-search-box">
                <Search className="pm-search-icon" size={16} />
                <input
                  type="search"
                  placeholder="Buscar produtos..."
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
                  <th>Nome / Descrição</th>
                  <th>Preço</th>
                  <th>Unidade</th>
                  <th style={{ textAlign: "center" }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                      Nenhum produto encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-muted" style={{ fontSize: "0.875rem" }}>
                          {product.description}
                        </div>
                      </td>
                      <td className="font-medium">
                        {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
                          product.selling_price,
                        )}
                      </td>
                      <td>
                        <span className="pm-badge">{product.unit_type}</span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <div>
                          <button
                            className="pm-btn pm-btn-ghost pm-btn-sm"
                            onClick={() => handleEdit(product)}
                            title="Editar produto"
                          >
                            <Pencil size={14} />
                            Editar
                          </button>
                          <button
                            className="pm-btn pm-btn-danger pm-btn-sm"
                            onClick={() => handleDelete(product.id)}
                            title="Excluir produto"
                          >
                            <Trash2 size={14} />
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal / Dialog */}
        {isDialogOpen && (
          <div className="pm-modal-overlay" onClick={() => setIsDialogOpen(false)}>
            <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
              <div className="pm-modal-header">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2 className="pm-modal-title">{isEditing ? "Editar Produto" : "Novo Produto"}</h2>
                  <button className="pm-btn pm-btn-ghost" onClick={() => setIsDialogOpen(false)}>
                    <X size={20} />
                  </button>
                </div>
                <p className="text-muted" style={{ marginTop: "0.25rem", fontSize: "0.875rem" }}>
                  Preencha os detalhes do produto abaixo.
                </p>
              </div>

              <div className="pm-modal-body">
                <div className="pm-form-group">
                  <label htmlFor="name" className="pm-label">
                    Nome do Produto
                  </label>
                  <input
                    id="name"
                    className="pm-input"
                    value={currentProduct.name || ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                    placeholder="Ex: Monitor 24 polegadas"
                  />
                </div>

                <div className="pm-form-group">
                  <label htmlFor="description" className="pm-label">
                    Descrição
                  </label>
                  <textarea
                    id="description"
                    className="pm-textarea"
                    value={currentProduct.description || ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                    placeholder="Detalhes técnicos, marca, modelo..."
                  />
                </div>

                <div className="grid-cols-2">
                  <div className="pm-form-group">
                    <label htmlFor="price" className="pm-label">
                      Preço (R$)
                    </label>
                    <input
                      id="price"
                      type="number"
                      className="pm-input"
                      value={currentProduct.selling_price || ""}
                      onChange={(e) =>
                        setCurrentProduct({ ...currentProduct, selling_price: Number.parseFloat(e.target.value) })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="pm-form-group">
                    <label htmlFor="unit" className="pm-label">
                      Unidade
                    </label>
                    <select
                      id="unit"
                      className="pm-select"
                      value={currentProduct.unit_type}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, unit_type: e.target.value })}
                    >
                      <option value="" disabled>
                        Selecione...
                      </option>
                      {UNIT_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label} ({type.value})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pm-modal-footer">
                <button className="pm-btn pm-btn-outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </button>
                <button className="pm-btn pm-btn-primary"  onClick={isEditing ? handleUpdate : handleSave} >
                  {isEditing ? "Salvar Alterações" : "Criar Produto"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
