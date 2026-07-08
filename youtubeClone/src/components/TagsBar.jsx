import React from 'react'
import Style from '../css/TagsBar.module.css'

const TagsBar = ({ activeCategory, setActiveCategory }) => {
  const tags = [
    'All',
    'Gaming',
    'Music',
    'ReactJS',
    'Web Development',
    'Lofi Beats',
    'Technology',
    'Live',
    'Comedy',
    'Sports',
    'Chef Recipes',
    'Design',
    'Gadgets'
  ]

  return (
    <div className={Style.tagsBarContainer}>
      {tags.map((tag) => {
        const isActive = activeCategory === tag
        return (
          <button
            key={tag}
            className={`${Style.tag} ${isActive ? Style.active : ''}`}
            onClick={() => setActiveCategory(tag)}
          >
            {tag}
          </button>
        )
      })}
    </div>
  )
}

export default TagsBar
