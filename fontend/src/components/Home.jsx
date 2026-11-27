import React from 'react'
import Feed from './Feed'
import { Outlet } from 'react-router-dom'
import RightSidebar from './RightSidebar'
import { useGetAllPost } from "@/hooks/useGetAllPost";

const Home = () => {
  useGetAllPost();
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 flex justify-center gap-8">
      <div className="w-full max-w-[680px]">
        <Feed />
        <Outlet />
      </div>
      <div className="hidden lg:block w-[320px] shrink-0">
        <RightSidebar />
      </div>
    </div>
  )
}
export default Home
