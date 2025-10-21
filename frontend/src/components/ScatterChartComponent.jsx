import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, Typography, Box } from "@mui/material";

const ScatterChartComponent = ({ data }) => {
  return (
      <Card
        sx={{
          bgcolor: "#1A3C33",
          color: "white",
          width: "100%",
          borderRadius: 4,
          boxShadow: "0px 2px 10px rgba(0,0,0,0.3)",
        }}
      >
        <CardContent>
          <Typography 
            variant="h1"
            sx={{ mb: 2, fontSize: 24, fontWeight: 'bold', textAlign: 'center' }}>
            Last Week
          </Typography>
          <Typography
            variant="subtitle2"
            sx={{ opacity: 0.7, mb: 1, fontSize: 14, }}
          >
            Calories
          </Typography>

          <ResponsiveContainer width="100%" height={220} >
            <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 10,  }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#284E40" />
              <XAxis
                dataKey="x"
                tick={{ fill: "#A0AFA8", fontSize: 12 }}
                axisLine={false}
              />
              <YAxis
                dataKey="y"
                tick={{ fill: "#A0AFA8", fontSize: 12 }}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1A3C33",
                  border: "none",
                  borderRadius: 8,
                  color: "#fff",
                }}
              />
              <Scatter
                name="CaloriasWeek"
                data={data}
                fill="#4ADE80"
                line={{ stroke: "#4ADE80", strokeWidth: 2 }}
                shape="circle"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
  );
};

export default ScatterChartComponent;
