import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import MainBox from './components/MainBox'
import VideoPlayer from './components/VideoPlayer'
import Style from './css/App.module.css'

const App = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedVideo, setSelectedVideo] = useState(null)
  const [darkMode, setDarkMode] = useState(true)

  // Apply dark mode theme class to html/document root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.setAttribute('data-theme', 'light')
    }
  }, [darkMode])

  // Handle category changes and reset search queries if necessary
  const handleCategorySelect = (category) => {
    setActiveCategory(category)
    setSearchQuery('') // Clear search query when filtering by category tags
  };

  const handleSearchSubmit = (query) => {
    setSearchQuery(query)
    setActiveCategory('') // Reset category tag filter when conducting custom search
  };

  return (
    <div className={Style.layout}>
      <Navbar 
        onSearch={handleSearchSubmit} 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen} 
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      <div className={Style.mainLayout}>
        <Sidebar 
          sidebarOpen={sidebarOpen} 
          activeCategory={activeCategory}
          setActiveCategory={handleCategorySelect}
        />
        <MainBox
          searchQuery={searchQuery}
          activeCategory={activeCategory}
          setActiveCategory={handleCategorySelect}
          setSelectedVideo={setSelectedVideo}
          sidebarOpen={sidebarOpen}
        />
      </div>

      {selectedVideo && (
        <VideoPlayer 
          video={selectedVideo} 
          onClose={() => setSelectedVideo(null)} 
          setSelectedVideo={setSelectedVideo}
        />
      )}
    </div>
  )
}

export default App