import React from 'react'
import { createRoot } from 'react-dom/client'
import { OrbitWatch } from './watch'
const root=createRoot(document.querySelector('#watch'))
function render(){root.render(<OrbitWatch size={Math.min(390,window.innerWidth-46)} autoSleep={false} />)}
window.addEventListener('resize',render)
render()
