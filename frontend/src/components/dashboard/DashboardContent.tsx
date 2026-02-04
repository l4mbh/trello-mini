import React from 'react'
import BoardsList from '../boards/BoardsList'

const DashboardContent = () => {
    return (
        <div className="flex-1 h-full overflow-y-auto bg-dark-bg p-5">
            <BoardsList />
        </div>
    )
}

export default DashboardContent