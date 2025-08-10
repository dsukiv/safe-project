// 模拟公告数据
export const announcements = [
  {
    id: '1',
    title: '重要安全漏洞修复通知',
    category: '系统漏洞',
    priority: '高',
    status: '已发布',
    scope: 'all',
    content: '我们最近发现并修复了一个重要的系统安全漏洞，该漏洞可能导致未经授权的访问。请所有用户及时更新系统版本至最新版本。\n\n更新步骤：\n1. 备份重要数据\n2. 下载最新安装包\n3. 按照指引完成更新\n\n如有问题请联系技术支持。',
    publisher: '系统管理员',
    publishTime: '2025-08-05 10:00:00',
    validTime: ['2025-08-05 10:00:00', '2025-08-20 10:00:00'],
    createTime: '2025-08-05 09:30:00',
    updateTime: null,
    attachments: [
      {
        id: 'file1',
        name: '更新指南.pdf',
        url: '/files/guide.pdf',
        size: 1024576
      }
    ]
  },
  {
    id: '2',
    title: '系统维护通知',
    category: '系统维护',
    priority: '中',
    status: '已发布',
    scope: 'specific',
    departments: ['tech', 'ops'],
    roles: ['admin', 'operator'],
    content: '计划于本周六凌晨2:00-6:00进行系统维护，期间系统将暂停服务。请相关人员做好准备工作。\n\n维护内容：\n1. 数据库优化\n2. 系统升级\n3. 性能调优',
    publisher: '运维团队',
    publishTime: '2025-08-04 14:30:00',
    validTime: ['2025-08-10 02:00:00', '2025-08-10 06:00:00'],
    createTime: '2025-08-04 14:00:00',
    updateTime: null,
    attachments: []
  },
  {
    id: '3',
    title: '新安全策略实施公告',
    category: '政策更新',
    priority: '低',
    status: '草稿',
    scope: 'all',
    content: '为了进一步提高系统安全性，我们将实施新的安全策略。主要变更包括密码策略更新、访问控制优化等。',
    publisher: '安全团队',
    publishTime: null,
    validTime: [],
    createTime: '2025-08-06 11:00:00',
    updateTime: null,
    attachments: [
      {
        id: 'file2',
        name: '安全策略说明.docx',
        url: '/files/security-policy.docx',
        size: 512000
      }
    ]
  }
]

// 模拟分类数据
export const categories = [
  { name: '系统漏洞', code: 1001, value: '系统漏洞', sort: 0 },
  { name: '安全预警', code: 1002, value: '安全预警', sort: 1 },
  { name: '政策更新', code: 1003, value: '政策更新', sort: 2 },
  { name: '系统维护', code: 1004, value: '系统维护', sort: 3 }
]

// 模拟部门数据
export const departments = [
  { label: '技术部', value: 'tech' },
  { label: '运维部', value: 'ops' },
  { label: '安全部', value: 'security' }
]

// 模拟角色数据
export const roles = [
  { label: '管理员', value: 'admin' },
  { label: '运维人员', value: 'operator' },
  { label: '普通用户', value: 'user' }
]
