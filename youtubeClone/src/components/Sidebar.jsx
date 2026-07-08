import React from 'react'
import Style from '../css/Sidebar.module.css'
import { Home, Flame, PlaySquare, Folder, History, Clock, ThumbsUp, Settings } from 'lucide-react'

const Sidebar = ({ sidebarOpen, activeCategory, setActiveCategory }) => {
  const menuItems = [
    { name: 'Home', icon: Home, value: 'All' },
    { name: 'Trending', icon: Flame, value: 'Trending' },
    { name: 'Subscriptions', icon: PlaySquare, value: 'Subscriptions' },
    { name: 'Library', icon: Folder, value: 'Library' },
    { name: 'History', icon: History, value: 'History' },
    { name: 'Watch Later', icon: Clock, value: 'Watch Later' },
    { name: 'Liked Videos', icon: ThumbsUp, value: 'Liked Videos' },
    { name: 'Settings', icon: Settings, value: 'Settings' },
  ]

  return (
    <aside className={`${Style.sidebar} ${sidebarOpen ? Style.expanded : Style.collapsed}`}>
      <nav className={Style.nav}>
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeCategory === item.value

          return (
            <button
              key={item.name}
              className={`${Style.link} ${isActive ? Style.active : ''}`}
              onClick={() => setActiveCategory(item.value)}
              title={item.name}
            >
              <Icon size={20} className={Style.icon} />
              <span className={Style.label}>{item.name}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar