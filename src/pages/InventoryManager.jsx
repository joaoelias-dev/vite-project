"use client"

import { useState } from "react";
import Header from "./components/Header.jsx";
import { useEffect } from "react";
import { Link } from 'react-router-dom';
import api from "../utils/api.js"
import "../css/inventory.css"

// Modelo Inventory para referência
class Inventory {
  constructor(data = {}) {
    this.id = data.id || null
    this.name = data.name || ""
    this.created_at = data.created_at ? new Date(data.created_at) : new Date()
    this.updated_at = data.updated_at ? new Date(data.updated_at) : new Date()
    this.deleted_at = data.deleted_at ? new Date(data.deleted_at) : null
  }
}

export default function InventoryManager() {
  const [inventories, setInventories] = useState([])

  useEffect(() => {
    api.get("/inventories")
    .then(response => {
      setInventories(response.data);
    })
    .catch(err => console.error(err));
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingInventory, setEditingInventory] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentInventory, setCurrentInventory] = useState(null)

  // Campos do formulário
  const [formData, setFormData] = useState({
    name: "",
  })

  const handleOpenModal = (inventory) => {
    setCurrentInventory(inventory)
    if (inventory) {
      setEditingInventory(inventory)
      setFormData({
        name: inventory.name,
      })
    } else {
      setEditingInventory(null)
      setFormData({
        name: "",
      })
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingInventory(null)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData({
      name: "",
    })
    setCurrentInventory(null)
    setEditingInventory(null)
  }

  const handleSave = (e) => {
    e.preventDefault();
    
    const inventoryData = {
      name: formData.name,
    }
    
    api.post("/inventories", inventoryData)
      .then(res => {
        setInventories(prev => [...prev, res.data.data]);
        handleCloseModal();
        resetForm();
      })
      .catch(err => console.log(err));
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    
    const inventoryData = {
      id: editingInventory.id,
      name: formData.name,
    }
    
    api.put("/inventories", inventoryData)
      .then(res => {
        const updatedInventory = res.data.data;
        
        setInventories(prev =>
          prev.map(inv =>
            inv.id === updatedInventory.id ? updatedInventory : inv
          )
        );
        
        handleCloseModal()
        resetForm();
      })
      .catch(err => console.log(err));
  }

  const handleDelete = (id) => {
    if (window.confirm("Tem certeza que deseja excluir este estoque?")) {
      setInventories((prev) => prev.filter((item) => item.id !== id))

      api.delete(`/inventories/${id}`)
      .catch(err => console.log(err));
    }
  }

  const filteredInventories = inventories.filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("pt-BR")
  }

  return (
    <div className="im-container">
      <Header/>

      <main className="im-main">
        <div className="im-page-header">
          <div className="im-title">
            <h1>Estoques</h1>
            <p>Gerencie os locais de armazenamento</p>
          </div>
          <button className="im-btn im-btn-primary" onClick={() => handleOpenModal()}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Novo Estoque
          </button>
        </div>

        <div className="im-card">
          <div className="im-card-header">
            <div className="im-toolbar">
              <div className="im-search-box">
                <svg
                  className="im-search-icon"
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  type="text"
                  className="im-input im-search-input"
                  placeholder="Buscar estoques..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="im-table-container">
            <table className="im-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Data Criação</th>
                  <th>Última Atualização</th>
                  <th className="text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventories.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted" style={{ padding: "2rem" }}>
                      Nenhum estoque encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredInventories.map((item) => (
                    <tr key={item.id}>
                      <td className="font-medium">
                        <Link to={`/inventories-entry/${item.id}/`}>{item.id}</Link>
                      </td>
                      <td className="font-medium">{item.name}</td>
                      <td className="text-muted">{formatDate(item.created_at)}</td>
                      <td className="text-muted">{formatDate(item.updated_at)}</td>
                      <td className="text-medium">
                        <button
                          className="im-btn im-btn-sm im-btn-outline"
                          onClick={() => handleOpenModal(item)}
                          style={{ marginRight: "0.5rem" }}
                        >
                          Editar
                        </button>
                        <button className="im-btn im-btn-sm im-btn-danger" onClick={() => handleDelete(item.id)}>
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div
          className="im-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal()
          }}
        >
          <div className="im-modal">
            <div className="im-modal-header">
              <h2 className="im-modal-title">{!editingInventory ? "Editar Estoque" : "Novo Estoque"}</h2>
            </div>
            <form onSubmit={!editingInventory ? handleSave : handleUpdate}>
              <div className="im-modal-body">
                <div className="im-form-group">
                  <label className="im-label">Nome do Estoque</label>
                  <input
                    name="name"
                    className="im-input"
                    placeholder="Ex: Depósito Central"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="im-modal-footer">
                <button type="button" className="im-btn im-btn-outline" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="im-btn im-btn-primary">
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
