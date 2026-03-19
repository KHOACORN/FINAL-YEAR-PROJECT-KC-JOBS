import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useTheme } from "./ThemeProvider";

interface BarChartData {
  name: string;
  value: number;
  color: string;
}

interface CustomBarChartProps {
  data: BarChartData[];
  title: string;
  description: string;
}

export default function CustomBarChart({ data, title, description }: CustomBarChartProps) {
  const { theme } = useTheme();
  
  // Log for debugging
  console.log('BarChart data:', data);
  
  // Custom tooltip component for better styling
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="backdrop-blur-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl shadow-xl p-4 transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <p className="font-semibold text-foreground text-sm">{label}</p>
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: payload[0].payload.color }}
            ></div>
          </div>
          <p className="text-foreground text-lg font-bold">{payload[0].value.toLocaleString()}</p>
          <p className="text-muted-foreground text-xs mt-1">Số lượng ứng viên</p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="rounded-3xl border border-slate-200/50 bg-gradient-to-br from-white/80 to-white/50 dark:from-slate-800/80 dark:to-slate-800/50 backdrop-blur-xl p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 25,
              right: 15,
              left: 30,
              bottom: 35,
            }}
          >
            <CartesianGrid 
              strokeDasharray="0" 
              stroke="hsl(var(--border))" 
              opacity={0.3} 
              vertical={false} 
            />
            <XAxis 
              dataKey="name" 
              angle={-25} 
              textAnchor="end" 
              height={55}
              tick={{ 
                fill: 'hsl(var(--foreground))', 
                fontSize: 12,
                fontWeight: 500
              }}
              tickMargin={10}
              axisLine={{ stroke: 'hsl(var(--border))', opacity: 0.5 }}
            />
            <YAxis 
              tick={{ 
                fill: 'hsl(var(--foreground))', 
                fontSize: 12,
                fontWeight: 500
              }}
              tickFormatter={(value) => value.toLocaleString()}
              axisLine={{ stroke: 'hsl(var(--border))', opacity: 0.5 }}
              tickMargin={10}
              width={40}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: 'rgba(0, 0, 0, 0.03)' }} 
              wrapperStyle={{ outline: 'none' }}
            />
            <Legend 
              formatter={() => "Số lượng ứng viên"}
              wrapperStyle={{ 
                color: 'hsl(var(--foreground))', 
                fontSize: '13px',
                fontWeight: 600,
                paddingTop: '10px'
              }}
              align="center"
              verticalAlign="top"
              height={40}
            />
            <Bar
              dataKey="value"
              name="Số lượng ứng viên"
              radius={[8, 8, 0, 0]}
              barSize={32}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color} 
                  stroke={entry.color}
                  strokeWidth={0.5}
                  opacity={0.9}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}