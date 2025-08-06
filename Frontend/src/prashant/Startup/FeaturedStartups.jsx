import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './startup.css'
const base_url = import.meta.env.VITE_API_URL


function FeaturedStartups() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [startupData, setStartupData] = useState([])  // hold fetched startups
  const [loading, setLoading] = useState(true)        // loading state

  // Fetch startups from backend and transform data shape
  const getStartUps = async () => {
    setLoading(true)   // start loading
    try {
      const response = await fetch(`${base_url}/startup/get`, {
        method: "GET"
      })
      const result = await response.json()
      console.log("Raw backend result:", result)

      const formatted = result
        .filter(item => item.role === 'startup')
        .map(item => ({
          id: item._id,
          name: item.startup.companyName,
          description: item.startup.companyDescription,
          raised: item.startup.evaluation,
          target: item.startup.targetFund,
          investors: item.investors || 'N/A',
          teamSize: item.startup.teamSize,
          location: item.startup.location,
          category: [item.startup.industry],
          tags: [item.startup.fundingStage, item.startup.foundedYear],
          icon: <img src={item.startup.businessLogo} alt={`${item.startup.companyName} logo`} className="startup-logo" />,
        }))

      setStartupData(formatted)
    } catch (error) {
      console.error("Failed to fetch startups:", error)
      setStartupData([])
    } finally {
      setLoading(false)  // stop loading
    }
  }

  useEffect(() => {
    getStartUps()
  }, [])

  const filteredStartups = startupData.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (selectedCategory === 'All' || s.category.includes(selectedCategory))
  )

  return (
    <div className="featured-section">
      <div className="filters">
        <input
          type="text"
          placeholder="Search startups..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="search-input"
          disabled={loading} // optionally disable input while loading
        />

        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="category-select"
          disabled={loading}  // optionally disable select while loading
        >
          <option value="All">All Categories</option>
          <option value="AI/ML">AI/ML</option>
          <option value="HealthTech">HealthTech</option>
          <option value="SaaS">SaaS</option>
          <option value="EdTech">EdTech</option>
          <option value="Cybersecurity">Cybersecurity</option>
          <option value="CleanTech">CleanTech</option>
        </select>
      </div>

      <h2 className="headingg">⭐ Startups</h2>

      {loading ? (
        <p className="loading-message">Loading startups...</p>
      ) : (
        <div className="card-container">
          {filteredStartups.length > 0 ? (
            filteredStartups.map((startup, index) => (
              <div key={index} className="card">
                <div className="card-header">
                  <div className="card-icon">{startup.icon}</div>
                  <div className="card-name"><h3>{startup.name}</h3></div>
                </div>
                <div className="card-neck">
                  <div className="badges">
                    {startup.category.map((cat, i) => (
                      <span key={i} className="badge">{cat}</span>
                    ))}
                  </div>
                  <div className="card-star"></div>
                </div>

                <p className="description">{startup.description}</p>
                <p><strong>Raised / Target:</strong> {startup.raised} / {startup.target}</p>
                <p><strong>Investors:</strong> 10</p>
                <p><strong>Team Size:</strong> {startup.teamSize}</p>
                <p><strong>Location:</strong> {startup.location}</p>

                <div className="tags">
                  {startup.tags.map((tag, i) => (
                    <span key={i} className="tag">{tag}</span>
                  ))}
                </div>

                <Link to={`/startups/${startup.id}`}>
                  <button className="details-btn">View Details</button>
                </Link>
              </div>
            ))
          ) : (
            <p>No startups found matching your criteria.</p>
          )}
        </div>
      )}
    </div>
  )
}

export default FeaturedStartups
