import React from 'react';
import {
  UserAddOutlined,
  HomeOutlined,
  FileAddOutlined,
  ShoppingOutlined,
  MessageOutlined,
  StarOutlined,
  EditOutlined,
  BarChartOutlined,
  DashboardOutlined,
} from '@ant-design/icons';

export type AdminQuickAction = {
  key: string;
  path: string;
  title: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  match?: (pathname: string) => boolean;
};

export const ADMIN_QUICK_ACTIONS: AdminQuickAction[] = [
  {
    key: 'overview',
    path: '/admin',
    title: 'Admin Overview',
    description: 'Dashboard overview and daily admin tools',
    color: '#6366f1',
    icon: <DashboardOutlined />,
    match: (pathname) => pathname === '/admin' || pathname === '/admin/',
  },
  {
    key: 'users',
    path: '/admin/users',
    title: 'User Management',
    description: 'Manage all users and permissions',
    color: '#1890ff',
    icon: <UserAddOutlined />,
  },
  {
    key: 'property-management',
    path: '/admin/property-management',
    title: 'Property Management',
    description: 'Manage all properties in the website',
    color: '#1890ff',
    icon: <HomeOutlined />,
  },
  {
    key: 'apartment-inquiries',
    path: '/admin/apartments-inquiries',
    title: 'Apartment Inquiries',
    description: 'Manage apartment listings and inquiries',
    color: '#faad14',
    icon: <FileAddOutlined />,
  },
  {
    key: 'applied-apartments',
    path: '/admin/applied-apartments',
    title: 'Applied Apartments',
    description: 'View and manage apartment applications',
    color: '#52c41a',
    icon: <FileAddOutlined />,
  },
  {
    key: 'housing-requests',
    path: '/admin/homepage-property-requests',
    title: 'Housing Requests',
    description: 'View and manage housing requests from homepage',
    color: '#1890ff',
    icon: <HomeOutlined />,
  },
  {
    key: 'furniture',
    path: '/admin/furniture',
    title: 'Furniture Management',
    description: 'Manage all furniture listings and inventory',
    color: '#fa8c16',
    icon: <ShoppingOutlined />,
  },
  {
    key: 'chatspot',
    path: '/ChatSpot',
    title: 'ChatSpot',
    description: 'Monitor and manage chat communications',
    color: '#722ed1',
    icon: <MessageOutlined />,
  },
  {
    key: 'marketing',
    path: '/marketing',
    title: 'Marketing',
    description: 'Manage marketing campaigns and promotions',
    color: '#eb2f96',
    icon: <StarOutlined />,
  },
  {
    key: 'news-blog',
    path: '/admin/news-blog',
    title: 'News & Blog',
    description: 'Manage news articles and blog posts',
    color: '#13c2c2',
    icon: <EditOutlined />,
  },
  {
    key: 'analytics',
    path: '/admin/analytics-financial',
    title: 'Analytics & Financial',
    description: 'View detailed analytics and financial reports',
    color: '#52c41a',
    icon: <BarChartOutlined />,
  },
];

export const getActiveAdminQuickActionKey = (pathname: string): string | null => {
  const exact = ADMIN_QUICK_ACTIONS.find((action) =>
    action.match ? action.match(pathname) : pathname === action.path || pathname.startsWith(action.path + '/')
  );
  return exact?.key ?? null;
};
