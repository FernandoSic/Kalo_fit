import React from 'react';
import { Button, FormControl, Link, Typography, FormLabel} from '@mui/material';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { TextField } from '@mui/material';
import { Link as LinkRouter } from 'react-router';
import { Box } from '@mui/material';
import { BannerTop } from '../components/BannerTop';
import jsPDF from 'jspdf';

// 🔹 Datos Dummy (mientras conectas el backend)
const dummyData = [
  { id: 1, product: "Cereal", qty: 10, date: "2025-10-21" },
  { id: 2, product: "Leche", qty: 5, date: "2025-10-22" },
  { id: 3, product: "Pan", qty: 7, date: "2025-10-23" },
];

// 🔹 Generar CSV en Front
const generateCSV = (data) => {
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row) => Object.values(row).join(",")).join("\n");
    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "export-history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// 🔹 Generar PDF en Front (muy básico)
const generatePDF = async (data) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Historial de Exportaciones", 14, 10);

    doc.setFontSize(10);
    let y = 20;

    data.forEach((item) => {
        doc.text(
        `#${item.id}  ${item.product} - ${item.qty} uds - ${item.date}`,
        14,
        y
        );
        y += 8;
    });

    doc.save("export-history.pdf");
};


export default function ExportHistoryOptions() {
    const [selectedOption, setSelectedOption] = React.useState("last-7-days");
    const [exportFormat, setExportFormat] = React.useState("csv");
    const [fromDate, setFromDate] = React.useState(null);
    const [toDate, setToDate] = React.useState(null);

    const handleChange = (event) => {
        setSelectedOption(event.target.value);
    };
    
    const handleExport = () => {
        if (selectedOption === "custom" && (!fromDate || !toDate)) {
            alert("Select both dates!");
            return;
        }

        if (fromDate && toDate && fromDate > toDate) {
            alert("The 'From' date cannot be later than 'To' date!");
            return;
        }

        console.log("✅ Exporting with settings:", {
            selectedOption,
            fromDate,
            toDate,
            exportFormat,
        });

        // 🔹 Por ahora: usar los datos dummy
        const dataToExport = dummyData;
        //const dataToExport = await fetch("http://tu-backend/endpoint").then(res => res.json());

        if (exportFormat === "csv") {
            generateCSV(dataToExport);
        } else if (exportFormat === "pdf") {
            generatePDF(dataToExport);
        }
    };


    
    return (
        <Box
            sx={{ 
                bgcolor: "background.default", 
                minHeight: "100vh" ,
                }}
        >
            {/* 🔹 Encabezado con botón de volver */}
                <BannerTop title="Export History" backTo="/welcome" />
            {/* 🔹 Contenido principal */}
            
            {/* Date */}
            <Box>
                <Box
                    sx={{ 
                    p: 2,  
                    bgcolor: "boottonBarContainer.main",
                    mx: 2,
                    borderRadius: 2,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexGrow: 1,
                    flexDirection: "column",
                }}
                >
                    <Typography variant="h6" fontWeight="bold">
                        Date
                    </Typography>
                </Box>
                <Box
                    sx={{
                    mt: 2,
                    p: 2,  
                    bgcolor: "onPrimary.main",
                    mx: 2,
                    borderRadius: 2,
                    display: "flex",
                    justifyContent: "left",
                    alignItems: "center",
                    flexGrow: 1,
                    flexDirection: "column",
                }}
                >
                    <FormControl fullWidth>
                        <FormLabel></FormLabel>

                        <RadioGroup
                            value={selectedOption}
                            onChange={handleChange}
                            name="date-to-export"
                        >
                            <FormControlLabel value="last-7-days" control={<Radio />} label="Last 7 Days" />
                            <FormControlLabel value="last-30-days" control={<Radio />} label="Last 30 Days" />
                            <FormControlLabel value="all-history" control={<Radio />} label="All History" />
                            <FormControlLabel value="custom" control={<Radio />} label="Custom" />
                        </RadioGroup>

                        {/* Mostrar fechas SOLO si custom está seleccionado */}
                        {selectedOption === "custom" && (
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <Box
                                sx={{
                                mt: 2,
                                display: "flex",
                                flexDirection: "column",
                                gap: 2,
                                p: 2,
                                borderRadius: 2,
                                bgcolor: "boottonBarContainer.main", // fondo oscuro similar a tu UI
                                }}
                            >
                                <DatePicker
                                label="From"
                                value={fromDate}
                                onChange={(newValue) => setFromDate(newValue)}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        variant: "filled",
                                    }
                                }}
                                />
                                <DatePicker
                                label="To"
                                value={toDate}
                                onChange={(newValue) => setToDate(newValue)}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        variant: "filled",
                                    }
                                }}
                                />
                            </Box>
                            </LocalizationProvider>
                        )}
                        </FormControl>
                </Box>
                
            </Box>
            
            {/* Format */}
            <Box sx={{ mt: 4 }}>
                <Box
                    sx={{ 
                        p: 2,  
                        bgcolor: "boottonBarContainer.main",
                        mx: 2,
                        borderRadius: 2,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        flexGrow: 1,
                        flexDirection: "column",
                    }}
                >
                    <Typography variant="h6" fontWeight="bold">
                        Format
                    </Typography>
                </Box>

                <Box
                    sx={{
                        mt: 2,
                        p: 2,  
                        bgcolor: "onPrimary.main",
                        mx: 2,
                        borderRadius: 2,
                        display: "flex",
                        justifyContent: "left",
                        alignItems: "center",
                        flexGrow: 1,
                        flexDirection: "column",
                    }}
                >
                    <FormControl fullWidth>
                        <RadioGroup
                            value={exportFormat}
                            onChange={(e) => setExportFormat(e.target.value)}
                            name="export-format"
                        >
                            <FormControlLabel value="csv" control={<Radio />} label="CSV" />
                            <FormControlLabel value="pdf" control={<Radio />} label="PDF" />
                        </RadioGroup>
                    </FormControl>
                </Box>
            </Box>



            {/* Botones */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    position: "fixed",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    p: 2,
                    pb: `calc(16px + env(safe-area-inset-bottom))`,
                    border: "none",
                    boxShadow: "none",
                }}>
                <Button
                    onClick={handleExport}
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    sx={{
                    borderRadius: 2,
                    py: 1.5,
                    fontWeight: "bold",
                    textTransform: "none",
                    }}
                >
                    Export
                </Button>

            </Box>
            
        </Box>
        
    );
}
