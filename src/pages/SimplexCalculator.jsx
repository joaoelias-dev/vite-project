"use client"

import { useEffect, useState } from "react"
import "../css/simplex-calculator.css"
import api from "../utils/api.js";
import Header from "./components/Header.jsx";

export default function SimplexCalculator() {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)

    // Estados do Formulário
    const [objective, setObjective] = useState("max") // 'max' (Lucro) ou 'min' (Custo)
    const [selectedProductIds, setSelectedProductIds] = useState([])
    const [restrictions, setRestrictions] = useState([])

    // Matriz de Coeficientes: { "prodId-restId": value }
    const [coefficients, setCoefficients] = useState({})
    const [products, setProducts] = useState([]);

    // Helpers
    const selectedProducts = products.filter((p) => selectedProductIds.includes(p.id))

    const toggleProduct = (id) => {
        setSelectedProductIds((prev) => (prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]))
    }

    const addRestriction = () => {
        const newId = restrictions.length > 0 ? Math.max(...restrictions.map((r) => r.id)) + 1 : 1
        setRestrictions([...restrictions, { id: newId, name: "", limit: 0 }])
    }

    const updateRestriction = (id, field, value) => {
        setRestrictions((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
    }

    const removeRestriction = (id) => {
        setRestrictions((prev) => prev.filter((r) => r.id !== id))
    }

    const updateCoefficient = (prodId, restId, value) => {
        setCoefficients((prev) => ({ ...prev, [`${prodId}-${restId}`]: value }))
    }

    useEffect(() => {
        // Buscar produtos do backend
        api.get("/products").then(res => {
            console.log(res.data);
            setProducts(res.data);
        }).catch(console.error);
    }, []);
    
    async function loadRestriction(){
        const ids = selectedProducts.map(produto => produto.id);
        console.log(ids)
        api.get("/restrictions", {
            params: {
                ids
            }
        })
        
        console.log(selectedProducts);
    }

    const handleCalculate = () => {
        setLoading(true)
        // Simulando chamada ao backend
        setTimeout(() => {
            // Mock da resposta baseada no JSON fornecido
            // const mockResponse = {
            //     message: "Cálculo realizado com sucesso",
            //     data: {
            //         z: 40,
            //         variables: selectedProducts.map((p) => ({
            //             name: p.name,
            //             value: Math.floor(Math.random() * 20), // Valor simulado
            //         })),
            //         restrictions: restrictions.map((r) => ({
            //             name: r.name || `Recurso ${r.id}`,
            //             value: Math.floor(Math.random() * r.limit), // Uso simulado
            //         })),
            //     },
            // }
            // setResult(mockResponse.data)
            //calcSimplex
            api.post("/calcSimplex")
            .then(res => {
                console.log(res.data.data)
                setResult(res.data.data)
            })
            
            setLoading(false)
            setStep(3)
        }, 1500)
    }

    const handleReset = () => {
        setStep(1)
        setResult(null)
        setSelectedProductIds([])
        setRestrictions([{ id: 1, name: "", limit: 0 }])
        setCoefficients({})
    }

    // Renderização dos Passos
    return (
        <>
            <Header />

            <div className="sc-container">

                <header className="sc-header">
                    <h1>Otimizador de Produção</h1>
                    <p>Utilize o algoritmo Simplex para maximizar seus lucros ou reduzir custos.</p>
                </header>

                {step === 1 && (
                    <div className="sc-step-card">
                        <div className="sc-step-title">
                            <span className="sc-step-number">1</span>
                            Configuração Inicial
                        </div>

                        <div className="sc-form-group">
                            <label className="sc-label">Qual é o seu objetivo?</label>
                            <div className="sc-toggle-group">
                                <div
                                    className={`sc-toggle-option ${objective === "max" ? "active" : ""}`}
                                    onClick={() => setObjective("max")}
                                >
                                    Maximizar Lucro
                                </div>
                                <div
                                    className={`sc-toggle-option ${objective === "min" ? "active" : ""}`}
                                    onClick={() => setObjective("min")}
                                >
                                    Minimizar Custo
                                </div>
                            </div>
                        </div>

                        <div className="sc-form-group">
                            <label className="sc-label">Selecione os produtos para o cálculo:</label>
                            <div className="sc-products-grid">
                                {products.map((product) => (
                                    <div
                                        key={product.id}
                                        className={`sc-product-card ${selectedProductIds.includes(product.id) ? "selected" : ""}`}
                                        onClick={() => toggleProduct(product.id)}
                                    >
                                        <div className="sc-check-icon">✓</div>
                                        <strong>{product.name}</strong>
                                        <div style={{ fontSize: "0.85rem", color: "#64748b", marginTop: "4px" }}>
                                            R$ {product.selling_price.toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginTop: "2rem", textAlign: "right" }}>
                            <button
                                className="sc-btn sc-btn-primary"
                                onClick={() => {setStep(2); loadRestriction()}}
                                disabled={selectedProductIds.length === 0}
                            >
                                Próximo Passo →
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="sc-step-card">
                        <div className="sc-step-title">
                            <span className="sc-step-number">2</span>
                            Definir Restrições
                        </div>

                        <div className="sc-form-group">
                            <div
                                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}
                            >
                                <label className="sc-label" style={{ marginBottom: 0 }}>
                                    Recursos Disponíveis (Ex: Kg de Farinha, Horas de Trabalho)
                                </label>
                                <button
                                    className="sc-btn sc-btn-outline"
                                    style={{ padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}
                                    onClick={addRestriction}
                                >
                                    + Adicionar Recurso
                                </button>
                            </div>

                            {restrictions.map((restriction, index) => (
                                <div key={restriction.id} className="sc-grid-2" style={{ marginBottom: "0.5rem", alignItems: "center" }}>
                                    <input
                                        className="sc-input"
                                        placeholder={`Nome do Recurso ${index + 1}`}
                                        value={restriction.name}
                                        onChange={(e) => updateRestriction(restriction.id, "name", e.target.value)}
                                    />
                                    <div style={{ display: "flex", gap: "0.5rem" }}>
                                        <input
                                            className="sc-input"
                                            type="number"
                                            placeholder="Limite Total"
                                            value={restriction.limit}
                                            onChange={(e) => updateRestriction(restriction.id, "limit", e.target.value)}
                                        />
                                        <button
                                            className="sc-btn sc-btn-danger"
                                            onClick={() => removeRestriction(restriction.id)}
                                            title="Remover"
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {restrictions.length > 0 && selectedProducts.length > 0 && (
                            <div className="sc-form-group" style={{ marginTop: "2rem" }}>
                                <label className="sc-label">Consumo por Produto</label>
                                <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "1rem" }}>
                                    Quanto cada produto consome de cada recurso?
                                </p>

                                <div style={{ overflowX: "auto" }}>
                                    <table className="sc-matrix-table">
                                        <thead>
                                            <tr>
                                                <th>Recurso</th>
                                                {selectedProducts.map((p) => (
                                                    <th key={p.id}>{p.name}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {restrictions.map((r) => (
                                                <tr key={r.id}>
                                                    <td style={{ fontWeight: 500 }}>{r.name || "(Sem nome)"}</td>
                                                    {selectedProducts.map((p) => (
                                                        <td key={p.id}>
                                                            <input
                                                                type="number"
                                                                className="sc-matrix-input"
                                                                placeholder="0"
                                                                onChange={(e) => updateCoefficient(p.id, r.id, e.target.value)}
                                                            />
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        <div style={{ marginTop: "2rem", display: "flex", justifyContent: "space-between" }}>
                            <button className="sc-btn sc-btn-outline" onClick={() => setStep(1)}>
                                ← Voltar
                            </button>
                            <button className="sc-btn sc-btn-primary" onClick={handleCalculate} disabled={loading}>
                                {loading ? "Calculando..." : "Calcular Otimização"}
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && result && (
                    <div className="sc-step-card">
                        <div className="sc-step-title" style={{ justifyContent: "center", color: "#4caf50" }}>
                            Resultado da Análise
                        </div>

                        <div className="sc-result-hero">
                            <h2>{objective === "max" ? "Lucro Máximo Estimado" : "Custo Mínimo Estimado"}</h2>
                            <div className="sc-result-value">R$ {result.z.toFixed(2)}</div>
                        </div>

                        <div className="sc-results-grid">
                            <div>
                                <h3 className="sc-label" style={{ fontSize: "1rem", marginBottom: "1rem" }}>
                                    Plano de Produção
                                </h3>
                                <ul className="sc-result-list">
                                    {result.variables.map((item, idx) => (
                                        <li key={idx} className="sc-result-item">
                                            <span>{item.name}</span>
                                            <span className="sc-badge sc-badge-success">{item.value} unidades</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <h3 className="sc-label" style={{ fontSize: "1rem", marginBottom: "1rem" }}>
                                    Uso de Recursos
                                </h3>
                                <ul className="sc-result-list">
                                    {result.restrictions.map((item, idx) => (
                                        <li key={idx} className="sc-result-item">
                                            <span>{item.name}</span>
                                            <span className="sc-badge">Uso: {item.value}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div style={{ marginTop: "2rem", textAlign: "center" }}>
                            <button className="sc-btn sc-btn-outline" onClick={handleReset}>
                                Novo Cálculo
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}
