const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const TOKEN = 'YOUR_DISCORD_BOT_TOKEN'; // Replace with your bot token
const CLIENT_ID = 'YOUR_CLIENT_ID';     // Replace with your app's client ID
const GUILD_ID = 'YOUR_GUILD_ID';       // Replace with your server's guild ID

const commands = [
    new SlashCommandBuilder()
        .setName('cost')
        .setDescription('Calculate item costs in work time and manage cost settings')
        .addSubcommand(sub => sub
            .setName('calculate')
            .setDescription('Calculate how long you need to work to afford an item')
            .addNumberOption(opt => opt
                .setName('item_cost')
                .setDescription('Cost of the item')
                .setRequired(true))
            .addNumberOption(opt => opt
                .setName('income_hour')
                .setDescription('Your income per hour (optional if set in config)')
                .setRequired(false))
        )
        .addSubcommand(sub => sub
            .setName('set')
            .setDescription('Set your work schedule and salary configuration')
            .addIntegerOption(opt => opt
                .setName('days_per_week')
                .setDescription('Number of days you work per week (1-7)')
                .setMinValue(1)
                .setMaxValue(7))
            .addIntegerOption(opt => opt
                .setName('hours_per_day')
                .setDescription('Number of hours you work per day (1-24)')
                .setMinValue(1)
                .setMaxValue(24))
            .addBooleanOption(opt => opt
                .setName('complex_time')
                .setDescription('Use complex time calculation (true) or simple hours (false)'))
            .addNumberOption(opt => opt
                .setName('salary_per_hour')
                .setDescription('Your salary per hour')
                .setMinValue(0.01))
        )
        .addSubcommand(sub => sub
            .setName('view')
            .setDescription('View your current cost calculator configuration')
        ),
    new SlashCommandBuilder()
        .setName('task')
        .setDescription('Project task tracker')
        .addSubcommand(sub => sub
            .setName('start')
            .setDescription('Start or resume a task timer')
            .addStringOption(opt => opt.setName('name').setDescription('Task name').setRequired(true))
        )
        .addSubcommand(sub => sub
            .setName('stop')
            .setDescription('Stop all running task timers')
        )
        .addSubcommand(sub => sub
            .setName('list')
            .setDescription('List your task timers')
        )
        .addSubcommand(sub => sub
            .setName('delete')
            .setDescription('Delete a task timer')
            .addStringOption(opt => opt.setName('name').setDescription('Task name').setRequired(true))
        )
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
    try {
        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            { body: commands }
        );
        console.log('Guild slash commands registered!');
    } catch (err) {
        console.error(err);
    }
})();
