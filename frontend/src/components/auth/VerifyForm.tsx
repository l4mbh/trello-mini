import { Button, Form, Input } from 'antd'
import React from 'react'

const VerifyForm = () => {
    return (
        <div className="flex flex-col items-center justify-center w-full max-w-full border border-gray-200 p-5 py-20">
            <h1 className='text-3xl font-bold mb-4'>Email verification</h1>
            <p className='text-gray-600 mb-4'>Please enter the code that send to your email address</p>
            <Form layout="vertical" className="flex w-full max-w-full flex-col">
                <Form.Item name="code" className="!w-full !max-w-full mb-0"
                    rules={[
                        { required: true, message: 'Code can not be empty' },
                    ]}
                >
                    <Input type="text" placeholder="Enter your code" className="w-full h-10 rounded-md border border-gray-300 p-2" />
                </Form.Item>
                <Form.Item className="!w-full !max-w-full mb-0">
                    <Button type="primary" size="large" className='w-full rounded-md' htmlType="submit">Submit</Button>
                </Form.Item>
            </Form>
        </div>
    )
}

export default VerifyForm