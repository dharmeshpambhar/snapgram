import React from 'react'
import { Outlet } from 'react-router-dom'
import LeftSidebar from './LeftSidebar'

function MainLayout() {
  return (
    <div className="min-h-screen bg-[#F4F7F9] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <LeftSidebar />
      <main className="md:pl-[80px] xl:pl-[250px] pb-20 md:pb-0 min-h-screen transition-all duration-200">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
