import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useTheme } from "./ThemeProvider";
import "./CustomLineChart.css";

interface LineChartData {
  name: string;
  value: number;
  color: string;
}

interface CustomLineChartProps {
  data: LineChartData[];
  title: string;
  description: string;
}

export default function CustomLineChart({ data, title, description }: CustomLineChartProps) {
  const { theme } = useTheme();
  
  // Log for debugging
  console.log('CustomLineChart data:', data);
  
  // Note: Some inline styles are necessary for Recharts components
  // - XAxis and YAxis tick styles are required for dynamic color theming
  // - Legend wrapperStyle is needed for text color theming
  // - Tooltip indicator color is dynamic based on data
  // These cannot be moved to CSS classes due to Recharts API limitations
  
  // Custom tooltip component for better styling
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-line-chart-tooltip">
          <p className="custom-line-chart-tooltip-title">{`Kỹ năng: ${label}`}</p>
          <p className="custom-line-chart-tooltip-value">{`Số lượng: ${payload[0].value}`}</p>
          <div className="custom-line-chart-tooltip-indicator">
            <div 
              className="custom-line-chart-tooltip-indicator-color" 
              style={{ backgroundColor: payload[0].payload.color }}
            ></div>
            <span className="custom-line-chart-tooltip-indicator-label">Ứng viên</span>
          </div>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="custom-line-chart-container">
      <div className="custom-line-chart-header">
        <h3 className="custom-line-chart-title">{title}</h3>
        <p className="custom-line-chart-description">{description}</p>
      </div>
      
      <div className="custom-line-chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 25,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
            <XAxis 
              dataKey="name" 
              angle={-45} 
              textAnchor="end" 
              height={60}
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              formatter={() => "Số lượng ứng viên"}
              wrapperStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Line
              type="monotone"
              dataKey="value"
              name="Số lượng ứng viên"
              stroke="#3b82f6"
              strokeWidth={3}
              activeDot={{ r: 8 }}
              dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}