![NORI](.github/images/header.jpg)

# NORI Discord Bot

My first try at a discord bot that I found lost on my drive.

A Discord bot for tracking task timers and calculating item costs in terms of work time. Perfect for freelancers, developers, and anyone who wants to understand the real cost of purchases in terms of their labor.

## Features

### 📊 Task Tracking
Track multiple tasks with individual timers to monitor how much time you spend on different projects.

- **Start/Stop Timers**: Begin tracking work on specific tasks
- **List Timers**: View all your tracked tasks with formatted time displays
- **Delete Timers**: Remove tasks you no longer need

### 💰 Cost Calculator
Calculate how long you need to work to afford an item based on your hourly income.

- **Smart Calculations**: Automatically uses your saved salary or specify a custom rate
- **Complex Time Mode**: Displays work time in years, months, weeks, days, hours, and minutes based on your actual work schedule
- **Simple Time Mode**: Shows total hours when using custom salary rates
- **Personalized Settings**: Configure your work schedule (days per week, hours per day) for accurate calculations

### ⚙️ User Configuration
Each user has their own personalized settings saved in JSON files.

- Work schedule (days per week, hours per day)
- Hourly salary/income
- Time display preference (complex or simple)

## Commands

### `/task` - Task Timer Management

- **`/task start name:<task_name>`**  
  Start or resume a task timer

- **`/task stop`**  
  Stop all running task timers and save elapsed time

- **`/task list`**  
  Display all your tasks with formatted time and status (running/stopped)

- **`/task delete name:<task_name>`**  
  Delete a specific task timer

### `/cost` - Cost Calculator

- **`/cost calculate item_cost:<amount> [income_hour:<amount>]`**  
  Calculate work time needed to afford an item
  - If `income_hour` is provided, shows simple time calculation
  - If omitted, uses your saved salary and complex time settings

- **`/cost set [days_per_week:<1-7>] [hours_per_day:<1-24>] [complex_time:<true/false>] [salary_per_hour:<amount>]`**  
  Configure your work schedule and salary settings (all parameters optional)

- **`/cost view`**  
  View your current configuration settings

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm
- A Discord Bot Token from the [Discord Developer Portal](https://discord.com/developers/applications)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/NamelessN3K0/NORI.git
   cd NORI
   ```

2. **Install dependencies**
   ```bash
   npm install discord.js
   ```

3. **Configure the bot**
   - Open `NORI.js` and replace `YOUR_DISCORD_BOT_TOKEN` with your bot token
   - Open `register_guild_commands.js` and set:
     - `TOKEN`: Your Discord bot token
     - `CLIENT_ID`: Your application's client ID
     - `GUILD_ID`: Your Discord server's guild ID (for testing)

4. **Register commands**
   ```bash
   node register_guild_commands.js
   ```

5. **Run the bot**
   ```bash
   node NORI.js
   ```

## Usage Examples

### Task Tracking
```
/task start name:Website Development
/task start name:Client Meeting Prep
/task stop
/task list
```

### Cost Calculator

**First-time setup:**
```
/cost set salary_per_hour:25 days_per_week:5 hours_per_day:8
```

**Calculate costs:**
```
/cost calculate item_cost:500
→ Shows: "1 week 1 day 1 hour" (based on your schedule)

/cost calculate item_cost:500 income_hour:20
→ Shows: "25 hours" (simple calculation with custom rate)
```

**View your settings:**
```
/cost view
```

## File Structure

```
NORI/
├── NORI.js                      # Main bot file
├── register_commands.js         # Global command registration
├── register_guild_commands.js   # Guild-specific command registration
├── user_data/                   # User data storage (auto-created)
│   └── <user_id>.json          # Individual user configurations and timers
└── README.md                    # This file
```

## Data Storage

User data is stored in JSON files in the `user_data/` directory. Each user has their own file containing:

```json
{
  "timers": {
    "Task Name": 3600
  },
  "active": {
    "Running Task": 1697500000000
  },
  "config": {
    "daysPerWeek": 5,
    "hoursPerDay": 8,
    "complexTime": true,
    "salaryPerHour": 25.50
  }
}
```

## Configuration

### Complex Time vs Simple Time

- **Complex Time** (default): Calculates work time based on your actual schedule
  - Example: "2 weeks 3 days 4 hours" (assuming 5 days/week, 8 hours/day)
  - Best for: Regular work schedules

- **Simple Time**: Shows total hours only
  - Example: "94 hours 30 minutes"
  - Best for: Irregular schedules or quick calculations
  - Automatically used when specifying a custom income rate

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
Feel free to take ideas and code from this repo if you find it usefull.

## License

This project is open source and available under the [MIT License](LICENSE).

## Author

Created by [NamelessN3K0](https://github.com/NamelessN3K0)

---

**Note**: Remember to keep your bot token secure and never commit it to version control!
