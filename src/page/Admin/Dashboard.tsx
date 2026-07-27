import React, { useEffect, useState } from 'react';
import { Typography, Row, Col, Card, Spin, Select } from 'antd';
import { FileTextOutlined, TeamOutlined } from '@ant-design/icons';
import Sidebar from '@/components/Sidebar';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  PieLabelRenderProps
} from 'recharts';
import axiosInstance from '@/services/constant/axiosInstance';

const { Title, Text } = Typography;

type CreatedByFilter = 'all' | 'admin' | 'user';

interface SentenceCreatorStats {
  total: number;
  adminCreated: number;
  userCreated: number;
}

interface SentencesResponse {
  count: number;
  totalCount: number;
  adminCreatedCount?: number;
  userCreatedCount?: number;
  creatorStats?: SentenceCreatorStats;
}

const filterOptions: Array<{ label: string; value: CreatedByFilter }> = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Admin tạo', value: 'admin' },
  { label: 'User tạo', value: 'user' }
];

const formatNumber = (value: number) => new Intl.NumberFormat('vi-VN').format(value);

const toNumber = (value: unknown) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [createdByFilter, setCreatedByFilter] = useState<CreatedByFilter>('all');
  const [sentenceStats, setSentenceStats] = useState<SentencesResponse | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get<SentencesResponse>('sentences', {
          params: {
            page: 1,
            limit: 1,
            createdByType: createdByFilter
          }
        });

        setSentenceStats(response.data);
      } catch (error) {
        console.error('Failed to fetch sentence stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [createdByFilter]);

  const creatorStats: SentenceCreatorStats = sentenceStats?.creatorStats ?? {
    total: sentenceStats?.totalCount ?? 0,
    adminCreated: sentenceStats?.adminCreatedCount ?? 0,
    userCreated: sentenceStats?.userCreatedCount ?? 0
  };

  const filteredTotal = sentenceStats?.totalCount ?? 0;
  const adminCreatedPercent = creatorStats.total > 0 ? (creatorStats.adminCreated / creatorStats.total) * 100 : 0;
  const userCreatedPercent = creatorStats.total > 0 ? (creatorStats.userCreated / creatorStats.total) * 100 : 0;
  const filteredPercent = creatorStats.total > 0 ? (filteredTotal / creatorStats.total) * 100 : 0;

  const filteredTotalLabel =
    createdByFilter === 'admin'
      ? 'Đang lọc Admin tạo'
      : createdByFilter === 'user'
        ? 'Đang lọc User tạo'
        : 'Tổng câu bảng sentence';

  const barChartData = [
    {
      name: 'Admin tạo',
      value: createdByFilter === 'user' ? 0 : creatorStats.adminCreated,
      fill: '#059669'
    },
    {
      name: 'User tạo',
      value: createdByFilter === 'admin' ? 0 : creatorStats.userCreated,
      fill: '#db2777'
    }
  ];

  const pieChartData = barChartData.map((item) => ({
    name: item.name,
    value: item.value,
    color: item.fill
  }));

  const COLORS = ['#059669', '#db2777'];

  const renderCustomLabel = (props: PieLabelRenderProps) => {
    const cx = toNumber(props.cx);
    const cy = toNumber(props.cy);
    const midAngle = toNumber(props.midAngle);
    const innerRadius = toNumber(props.innerRadius);
    const outerRadius = toNumber(props.outerRadius);
    const percent = toNumber(props.percent);
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="font-bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="space-y-2">
            <Title
              level={1}
              className="!mb-0 !text-3xl md:!text-4xl !font-bold !text-blue-600"
              style={{ letterSpacing: 0 }}
            >
              Dashboard
            </Title>
            <Text className="text-gray-500">Quản lý và theo dõi tiến độ thu thập dữ liệu</Text>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Spin size="large" />
            </div>
          ) : (
            <>
              <Card
                title={
                  <div className="flex items-center gap-2">
                    <FileTextOutlined className="text-blue-600" />
                    <span className="font-semibold">Thống kê bảng sentence theo người tạo</span>
                  </div>
                }
                extra={
                  <Select<CreatedByFilter>
                    value={createdByFilter}
                    onChange={setCreatedByFilter}
                    options={filterOptions}
                    style={{ width: 160 }}
                  />
                }
                className="shadow-sm rounded-xl border-gray-100"
                styles={{ body: { padding: '16px' } }}
              >
                <Row gutter={[12, 12]} className="mb-4">
                  <Col xs={24} md={8}>
                    <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                      <Text className="text-xs text-gray-500 font-medium block mb-1">{filteredTotalLabel}</Text>
                      <Text className="text-2xl font-bold text-blue-600">{formatNumber(filteredTotal)}</Text>
                      <Text className="block text-xs text-gray-500 mt-1">{filteredPercent.toFixed(1)}%</Text>
                    </div>
                  </Col>
                  <Col xs={24} md={8}>
                    <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
                      <Text className="text-xs text-gray-500 font-medium block mb-1">Admin tạo</Text>
                      <Text className="text-2xl font-bold text-emerald-600">{formatNumber(creatorStats.adminCreated)}</Text>
                      <Text className="block text-xs text-gray-500 mt-1">{adminCreatedPercent.toFixed(1)}%</Text>
                    </div>
                  </Col>
                  <Col xs={24} md={8}>
                    <div className="rounded-lg border border-pink-100 bg-pink-50 p-4">
                      <Text className="text-xs text-gray-500 font-medium block mb-1">User tạo</Text>
                      <Text className="text-2xl font-bold text-pink-600">{formatNumber(creatorStats.userCreated)}</Text>
                      <Text className="block text-xs text-gray-500 mt-1">{userCreatedPercent.toFixed(1)}%</Text>
                    </div>
                  </Col>
                </Row>

                <div className="overflow-x-auto">
                  <div className="min-w-[640px]">
                    <div className="grid grid-cols-4 gap-3 border-b border-gray-100 pb-2 text-xs font-semibold text-gray-500">
                      <span>Bảng dữ liệu</span>
                      <span className="text-right">Tổng câu</span>
                      <span className="text-right">Admin tạo</span>
                      <span className="text-right">User tạo</span>
                    </div>
                    <div className="grid grid-cols-4 gap-3 py-3 text-sm">
                      <span className="font-medium text-gray-700">sentence</span>
                      <span className="text-right font-semibold text-blue-600">{formatNumber(creatorStats.total)}</span>
                      <span className="text-right font-semibold text-emerald-600">{formatNumber(creatorStats.adminCreated)}</span>
                      <span className="text-right font-semibold text-pink-600">{formatNumber(creatorStats.userCreated)}</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card
                    title={
                      <div className="flex items-center gap-2">
                        <FileTextOutlined className="text-blue-600" />
                        <span className="font-semibold">Biểu đồ cột</span>
                      </div>
                    }
                    className="shadow-sm rounded-xl border-gray-100"
                    styles={{ body: { padding: '12px' } }}
                  >
                    <ResponsiveContainer width="100%" height={380}>
                      <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(value) => formatNumber(Number(value))} />
                        <Bar dataKey="value" name="Số lượng" radius={[8, 8, 0, 0]}>
                          {barChartData.map((entry, index) => (
                            <Cell key={`bar-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>

                <Col xs={24} lg={12}>
                  <Card
                    title={
                      <div className="flex items-center gap-2">
                        <TeamOutlined className="text-green-600" />
                        <span className="font-semibold">Biểu đồ phân bổ</span>
                      </div>
                    }
                    className="shadow-sm rounded-xl border-gray-100"
                    styles={{ body: { padding: '12px' } }}
                  >
                    <ResponsiveContainer width="100%" height={380}>
                      <PieChart>
                        <Pie
                          data={pieChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={renderCustomLabel}
                          outerRadius={110}
                          dataKey="value"
                        >
                          {pieChartData.map((entry, index) => (
                            <Cell key={`pie-${entry.name}`} fill={entry.color || COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatNumber(Number(value))} />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>

              <Card className="shadow-sm rounded-xl border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <Row gutter={[24, 24]}>
                  <Col xs={24} md={12}>
                    <Title level={4} className="!text-blue-600 !mb-2">Thống kê dữ liệu câu</Title>
                    <Text className="text-gray-600 text-sm block mb-4">
                      Theo dõi tổng số câu trong bảng sentence và phân loại theo người tạo.
                    </Text>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Admin tạo:</span>
                        <span className="font-semibold text-emerald-600">
                          {formatNumber(creatorStats.adminCreated)} ({adminCreatedPercent.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">User tạo:</span>
                        <span className="font-semibold text-pink-600">
                          {formatNumber(creatorStats.userCreated)} ({userCreatedPercent.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Đang lọc:</span>
                        <span className="font-semibold text-blue-600">{formatNumber(filteredTotal)}</span>
                      </div>
                    </div>
                  </Col>

                  <Col xs={24} md={12}>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-white rounded-lg border border-blue-200">
                        <div className="text-xs text-gray-500 mb-1">Tổng câu</div>
                        <div className="text-xl font-bold text-blue-600">{formatNumber(creatorStats.total)}</div>
                      </div>
                      <div className="p-3 bg-white rounded-lg border border-green-200">
                        <div className="text-xs text-gray-500 mb-1">Admin tạo</div>
                        <div className="text-xl font-bold text-green-600">{formatNumber(creatorStats.adminCreated)}</div>
                      </div>
                      <div className="p-3 bg-white rounded-lg border border-pink-200">
                        <div className="text-xs text-gray-500 mb-1">User tạo</div>
                        <div className="text-xl font-bold text-pink-600">{formatNumber(creatorStats.userCreated)}</div>
                      </div>
                      <div className="p-3 bg-white rounded-lg border border-purple-200">
                        <div className="text-xs text-gray-500 mb-1">Đang lọc</div>
                        <div className="text-xl font-bold text-purple-600">{formatNumber(filteredTotal)}</div>
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
