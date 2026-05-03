'use client'

import { ConfigProvider, theme } from 'antd'
import { AuthProvider } from '@/hooks/useAuth'
import zhCN from 'antd/locale/zh_CN'
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>
        <ConfigProvider
          locale={zhCN}
          theme={{
            algorithm: theme.defaultAlgorithm,
            token: {
              colorPrimary: '#1a1a1a',
              colorBgContainer: '#ffffff',
              colorBgElevated: '#ffffff',
              colorBorder: '#e5e5e5',
              colorBorderSecondary: '#f0f0f0',
              colorText: '#1a1a1a',
              colorTextSecondary: '#666666',
              borderRadius: 8,
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            },
            components: {
              Button: {
                borderRadius: 8,
                controlHeight: 36,
                paddingContentHorizontal: 16,
              },
              Input: {
                borderRadius: 8,
                controlHeight: 36,
              },
              Select: {
                borderRadius: 8,
                controlHeight: 36,
              },
              Card: {
                borderRadiusLG: 12,
              },
              Modal: {
                borderRadiusLG: 16,
              },
              Table: {
                borderRadius: 12,
              },
              Menu: {
                itemBorderRadius: 8,
                itemSelectedBg: '#f5f5f5',
              },
            },
          }}
        >
          <AuthProvider>
            {children}
          </AuthProvider>
        </ConfigProvider>
      </body>
    </html>
  )
}