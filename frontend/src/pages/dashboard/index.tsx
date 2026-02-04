import React from 'react'
import DashboardSidebar from '../../components/dashboard/DashboardSidebar'
import DashboardContent from '../../components/dashboard/DashboardContent'

const index = () => {
    return (
        <main className="flex h-full">
            <DashboardSidebar />
            <DashboardContent />
        </main>
    )
}

export default index