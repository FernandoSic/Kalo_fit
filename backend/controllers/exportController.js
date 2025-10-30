const { FoodLog, Food, Unit, Tag, User } = require("../models");
const { Op } = require("sequelize");
const dayjs = require("dayjs");
const logger = require("../config/logger");

module.exports = {
    async exportUserHistory(req, res) {
        try {
        const userId = req.user.id; // Usuario autenticado
        const { format, dateRange } = req.query;
        
        // Calcular rango de fechas
        let startDate, endDate;
        switch(dateRange) {
            case 'last-7-days':
            startDate = dayjs().subtract(7, 'day').startOf('day');
            endDate = dayjs().endOf('day');
            break;
            case 'last-30-days':
            startDate = dayjs().subtract(30, 'day').startOf('day');
            endDate = dayjs().endOf('day');
            break;
            case 'custom':
            if (req.query.fromDate && req.query.toDate) {
                startDate = dayjs(req.query.fromDate).startOf('day');
                endDate = dayjs(req.query.toDate).endOf('day');
            }
            break;
            case 'all-history':
            default:
            startDate = dayjs('2000-01-01').startOf('day');
            endDate = dayjs().endOf('day');
        }

        // Obtener registros
        const foodLogs = await FoodLog.findAll({
            where: {
            userId,
            consumedAt: {
                [Op.between]: [startDate.toDate(), endDate.toDate()]
            },
            deletedAt: null
            },
            include: [
            {
                model: Food,
                as: "food",
                attributes: ['name']
            },
            {
                model: Unit,
                as: "unit",
                attributes: ['name']
            },
            {
                model: Tag,
                as: "tags",
                through: { attributes: [] },
                attributes: ['name']
            }
            ],
            order: [['consumedAt', 'ASC']]
        });

        // Formatear datos para exportación
        const exportData = foodLogs.map(log => ({
            date: dayjs(log.consumedAt).format('YYYY-MM-DD'),
            time: dayjs(log.consumedAt).format('HH:mm'),
            food: log.food?.name || 'Custom entry',
            quantity: log.quantity || 0,
            unit: log.unit?.name || 'grams',
            grams: log.grams || 0,
            calories: log.totalCalories || 0,
            tags: log.tags?.map(t => t.name).join(', ') || '',
            notes: log.notes || ''
        }));

        // Enviar respuesta
        res.json({
            data: exportData,
            metadata: {
            userId,
            exportDate: new Date().toISOString(),
            dateRange: {
                from: startDate.format('YYYY-MM-DD'),
                to: endDate.format('YYYY-MM-DD')
            },
            totalEntries: exportData.length
            }
        });

        } catch (error) {
        logger.error(`Error exporting user history: ${error.message}`);
        res.status(500).json({ error: "Error generating export" });
        }
    }
};