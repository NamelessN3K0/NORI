const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const TOKEN = 'YOUR_DISCORD_BOT_TOKEN'; // Replace with your bot token

const DATA_DIR = './user_data';
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

function getUserFile(userId) {
    return path.join(DATA_DIR, `${userId}.json`);
}

function loadUserTimers(userId) {
    const file = getUserFile(userId);
    if (fs.existsSync(file)) {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
    return { 
        timers: {}, 
        active: {},
        config: {
            daysPerWeek: 5,
            hoursPerDay: 8,
            complexTime: true,
            salaryPerHour: null
        }
    };
}

function saveUserTimers(userId, data) {
    fs.writeFileSync(getUserFile(userId), JSON.stringify(data, null, 2));
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    
    // Handle /cost command
    if (interaction.commandName === 'cost') {
        const userId = interaction.user.id;
        let data = loadUserTimers(userId);
        
        if (!data.config) {
            data.config = { daysPerWeek: 5, hoursPerDay: 8, complexTime: true, salaryPerHour: null };
        }
        
        const sub = interaction.options.getSubcommand();
        
        // Handle /cost config subcommands
        if (sub === 'set') {
            const daysPerWeek = interaction.options.getInteger('days_per_week');
            const hoursPerDay = interaction.options.getInteger('hours_per_day');
            const complexTime = interaction.options.getBoolean('complex_time');
            const salaryPerHour = interaction.options.getNumber('salary_per_hour');
            
            if (daysPerWeek !== null) {
                if (daysPerWeek < 1 || daysPerWeek > 7) {
                    await interaction.reply('Days per week must be between 1 and 7.');
                    return;
                }
                data.config.daysPerWeek = daysPerWeek;
            }
            
            if (hoursPerDay !== null) {
                if (hoursPerDay < 1 || hoursPerDay > 24) {
                    await interaction.reply('Hours per day must be between 1 and 24.');
                    return;
                }
                data.config.hoursPerDay = hoursPerDay;
            }
            
            if (complexTime !== null) {
                data.config.complexTime = complexTime;
            }
            
            if (salaryPerHour !== null) {
                if (salaryPerHour <= 0) {
                    await interaction.reply('Salary per hour must be greater than 0.');
                    return;
                }
                data.config.salaryPerHour = salaryPerHour;
            }
            
            saveUserTimers(userId, data);
            
            const embed = new EmbedBuilder()
                .setTitle('⚙️ Configuration Updated')
                .setColor(0xe68524)
                .addFields(
                    { name: 'Days per Week', value: data.config.daysPerWeek.toString(), inline: true },
                    { name: 'Hours per Day', value: data.config.hoursPerDay.toString(), inline: true },
                    { name: 'Complex Time', value: data.config.complexTime ? 'Enabled' : 'Disabled', inline: true },
                    { name: 'Salary per Hour', value: data.config.salaryPerHour ? `€${data.config.salaryPerHour.toFixed(2)}` : 'Not set', inline: true }
                );
            
            await interaction.reply({ embeds: [embed] });
            return;
        } 
        
        if (sub === 'view') {
            const embed = new EmbedBuilder()
                .setTitle('⚙️ Your Configuration')
                .setColor(0xe68524)
                .addFields(
                    { name: 'Days per Week', value: data.config.daysPerWeek.toString(), inline: true },
                    { name: 'Hours per Day', value: data.config.hoursPerDay.toString(), inline: true },
                    { name: 'Complex Time', value: data.config.complexTime ? 'Enabled' : 'Disabled', inline: true },
                    { name: 'Salary per Hour', value: data.config.salaryPerHour ? `€${data.config.salaryPerHour.toFixed(2)}` : 'Not set', inline: true }
                )
                .setDescription('Complex time calculates work time based on your schedule. Simple time shows only total hours.');
            
            await interaction.reply({ embeds: [embed] });
            return;
        }
        
        // Handle /cost calculate (default subcommand)
        if (sub === 'calculate') {
            const itemCost = interaction.options.getNumber('item_cost');
            let incomePerHour = interaction.options.getNumber('income_hour');
            
            // If income_hour not provided, use saved salary
            if (incomePerHour === null) {
                if (data.config.salaryPerHour === null) {
                    await interaction.reply('Please provide your income per hour or set it in your config with `/cost set salary_per_hour:<amount>`');
                    return;
                }
                incomePerHour = data.config.salaryPerHour;
            }
            
            if (incomePerHour <= 0) {
                await interaction.reply('Income per hour must be greater than 0.');
                return;
            }
            
            const config = data.config;
            
            // Calculate hours needed to afford the item
            const hoursNeeded = itemCost / incomePerHour;
            
            let timeStr = '';
            let useSimpleTime = interaction.options.getNumber('income_hour') !== null; // Use simple time if salary was manually specified
            
            if (!useSimpleTime && config.complexTime) {
                // Complex time calculation based on work schedule
                const hoursPerWeek = config.daysPerWeek * config.hoursPerDay;
                const hoursPerMonth = hoursPerWeek * 4.345; // Average weeks per month
                const hoursPerYear = hoursPerMonth * 12;
                
                const years = Math.floor(hoursNeeded / hoursPerYear);
                const months = Math.floor((hoursNeeded % hoursPerYear) / hoursPerMonth);
                const weeks = Math.floor((hoursNeeded % hoursPerMonth) / hoursPerWeek);
                const days = Math.floor((hoursNeeded % hoursPerWeek) / config.hoursPerDay);
                const hours = Math.floor(hoursNeeded % config.hoursPerDay);
                const minutes = Math.floor((hoursNeeded % 1) * 60);
                
                if (years > 0) timeStr += `${years} year${years > 1 ? 's' : ''} `;
                if (months > 0) timeStr += `${months} month${months > 1 ? 's' : ''} `;
                if (weeks > 0) timeStr += `${weeks} week${weeks > 1 ? 's' : ''} `;
                if (days > 0) timeStr += `${days} day${days > 1 ? 's' : ''} `;
                if (hours > 0) timeStr += `${hours} hour${hours > 1 ? 's' : ''} `;
                if (minutes > 0 || timeStr === '') timeStr += `${minutes} minute${minutes !== 1 ? 's' : ''}`;
            } else {
                // Simple time: just show hours and minutes
                const hours = Math.floor(hoursNeeded);
                const minutes = Math.floor((hoursNeeded % 1) * 60);
                
                if (hours > 0) timeStr += `${hours} hour${hours > 1 ? 's' : ''} `;
                if (minutes > 0 || timeStr === '') timeStr += `${minutes} minute${minutes !== 1 ? 's' : ''}`;
            }
            
            const embed = new EmbedBuilder()
                .setTitle('💰 Item Cost Calculator')
                .setColor(0xe68524)
                .setDescription(`To afford an item costing **€${itemCost.toFixed(2)}** with an income of **€${incomePerHour.toFixed(2)}/hour**:`)
                .addFields({
                    name: '⏱️ Work Time Required',
                    value: timeStr.trim(),
                    inline: false
                });
            
            if (!useSimpleTime) {
                embed.setFooter({ text: `Using ${config.complexTime ? 'complex' : 'simple'} time | ${config.daysPerWeek} days/week | ${config.hoursPerDay} hours/day` });
            } else {
                embed.setFooter({ text: 'Using simple time (custom salary)' });
            }
            
            await interaction.reply({ embeds: [embed] });
            return;
        }
    }
    
    if (interaction.commandName !== 'task') return;

    const userId = interaction.user.id;
    let data = loadUserTimers(userId);
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
        const taskName = interaction.options.getString('name');
        if (data.active[taskName]) {
            await interaction.reply(`Task "${taskName}" is already running.`);
            return;
        }
        data.active[taskName] = Date.now();
        saveUserTimers(userId, data);
        await interaction.reply(`Started task: ${taskName}`);
    }

    else if (sub === 'stop') {
        const stopped = [];
        for (const name in data.active) {
            const start = data.active[name];
            const elapsed = Math.floor((Date.now() - start) / 1000);
            data.timers[name] = (data.timers[name] || 0) + elapsed;
            stopped.push({ name, elapsed });
        }
        data.active = {};
        saveUserTimers(userId, data);
        if (stopped.length === 0) {
            await interaction.reply('No tasks were running.');
        } else {
            await interaction.reply(`Stopped tasks:\n${stopped.map(t => `${t.name}: +${t.elapsed}s`).join('\n')}`);
        }
    }

    else if (sub === 'list') {
        const allTasks = Object.keys(data.timers);
        if (allTasks.length === 0) {
            await interaction.reply('No tasks found.');
            return;
        }
        const embed = new EmbedBuilder()
            .setTitle('Task Tracker')
            .setColor(0xe68524)
            .setDescription('Here are your tracked tasks:');

        for (const name of allTasks) {
            const secs = data.timers[name];
            const running = data.active[name] ? '🟢 Running' : '⏸️ Stopped';
            
            // Convert seconds to readable format
            let timeStr = '';
            const days = Math.floor(secs / 86400);
            const hours = Math.floor((secs % 86400) / 3600);
            const minutes = Math.floor((secs % 3600) / 60);
            const seconds = secs % 60;
            
            if (days > 0) timeStr += `${days}d `;
            if (hours > 0 || days > 0) timeStr += `${hours}h `;
            if (minutes > 0 || hours > 0 || days > 0) timeStr += `${minutes}m `;
            timeStr += `${seconds}s`;
            
            embed.addFields({
                name: name,
                value: `Time: ${timeStr}\nStatus: ${running}`,
                inline: false
            });
        }
        await interaction.reply({ embeds: [embed] });
    }

    else if (sub === 'delete') {
        const taskName = interaction.options.getString('name');
        let existed = false;
        if (data.timers[taskName] !== undefined) {
            delete data.timers[taskName];
            existed = true;
        }
        if (data.active[taskName] !== undefined) {
            delete data.active[taskName];
            existed = true;
        }
        saveUserTimers(userId, data);
        if (existed) {
            await interaction.reply(`Deleted task: ${taskName}`);
        } else {
            await interaction.reply(`Task "${taskName}" does not exist.`);
        }
    }
});

client.once('clientReady', () => {
    console.log(`Logged in as ${client.user.tag}`);
});

client.login(TOKEN);