import React from 'react'
import { Button } from 'antd'
import { BarChartOutlined } from '@ant-design/icons'

const DashboardSidebar = () => {
    return (
        <div className="w-64 h-full bg-dark-sidebar px-5 pt-5 border-r border-gray-700">
            <Button type="primary" size='large' icon={<BarChartOutlined />} className='w-full justify-start !font-bold'>
                Boards
            </Button>
        </div>
    )
}

export default DashboardSidebar