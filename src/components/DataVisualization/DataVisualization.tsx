import React from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { VisualizationData } from "../../types";

interface DataVisualizationProps {
  visualization: VisualizationData;
}

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

const DataVisualization: React.FC<DataVisualizationProps> = ({
  visualization,
}) => {
  const { type, chartType, data, config } = visualization;
  console.log("visualization", visualization);

  if (type === "table" && Array.isArray(data)) {
    return (
      <div className="mt-4 bg-white rounded-lg shadow-md p-4">
        {config?.title && (
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {config.title}
          </h3>
        )}
        {config?.description && (
          <p className="text-sm text-gray-600 mb-4">{config.description}</p>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {data.length > 0 &&
                  Object.keys(data[0]).map((header) => (
                    <th
                      key={header}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.slice(0, 50).map((row, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  {Object.values(row).map((value, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                    >
                      {value?.toString() || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.length > 50 && (
          <p className="text-sm text-gray-500 mt-2">
            Showing first 50 rows of {data.length} total rows
          </p>
        )}
      </div>
    );
  }

  if (type === "chart") {
    const renderChart = () => {
      const chartConfig = data as any;
      const chartData = chartConfig.data as any[];

      const commonProps = {
        data: chartData,
        margin: { top: 5, right: 30, left: 20, bottom: 5 },
      };

      console.log("chartConfig.type", chartConfig.type);

      switch (chartConfig.type || chartConfig.chartType) {
        case "bar":
          console.log("chartData", chartData);
          return (
            <BarChart {...commonProps} width={500} height={300}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey={config?.xKey || Object.keys(chartData[0] || {})[0]}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar
                dataKey={config?.yKey || Object.keys(chartData[0] || {})[1]}
                fill="#8884d8"
              />
            </BarChart>
          );

        case "line":
          return (
            <LineChart {...commonProps} width={500} height={300}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey={config?.xKey || Object.keys(chartData[0] || {})[0]}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey={config?.yKey || Object.keys(chartData[0] || {})[1]}
                stroke="#8884d8"
                strokeWidth={2}
              />
            </LineChart>
          );

        case "area":
          return (
            <AreaChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey={config?.xKey || Object.keys(chartData[0] || {})[0]}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey={config?.yKey || Object.keys(chartData[0] || {})[1]}
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.6}
              />
            </AreaChart>
          );

        case "pie":
          return (
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey={config?.yKey || Object.keys(chartData[0] || {})[1]}
                nameKey={config?.xKey || Object.keys(chartData[0] || {})[0]}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          );

        default:
          return (
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey={config?.xKey || Object.keys(chartData[0] || {})[0]}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar
                dataKey={config?.yKey || Object.keys(chartData[0] || {})[1]}
                fill="#8884d8"
              />
            </BarChart>
          );
      }
    };

    return (
      <div className="mt-4 bg-white rounded-lg shadow-md p-4">
        {config?.title && (
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {config.title}
          </h3>
        )}
        {config?.description && (
          <p className="text-sm text-gray-600 mb-4">{config.description}</p>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <div>{renderChart()}</div>
        </ResponsiveContainer>
      </div>
    );
  }

  return null;
};

export default DataVisualization;
