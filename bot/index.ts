import { Client, GatewayIntentBits, Events, SlashCommandBuilder, REST, Routes } from "discord.js";

// Bot configuration
const DISCORD_TOKEN = process.env.DISCORD_BOT_TOKEN!;
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID!;

// Initialize client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
  ],
});

// Slash commands
const commands = [
  new SlashCommandBuilder()
    .setName("bloom")
    .setDescription("Bloom content management")
    .addSubcommand((sub) =>
      sub
        .setName("queue")
        .setDescription("View your scheduled posts queue")
    )
    .addSubcommand((sub) =>
      sub
        .setName("schedule")
        .setDescription("Schedule a new post")
        .addStringOption((opt) =>
          opt.setName("content").setDescription("Content to post").setRequired(true)
        )
        .addStringOption((opt) =>
          opt
            .setName("platforms")
            .setDescription("Platforms (comma-separated: twitter,instagram,tiktok)")
            .setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName("time").setDescription("When to post (e.g., 'in 2 hours', '2pm EST')")
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("status")
        .setDescription("Check status of your posts")
    ),
].map((cmd) => cmd.toJSON());

// Register commands
async function registerCommands() {
  const rest = new REST().setToken(DISCORD_TOKEN);
  
  try {
    console.log("🌸 Registering slash commands...");
    await rest.put(Routes.applicationCommands(DISCORD_CLIENT_ID), { body: commands });
    console.log("✅ Commands registered!");
  } catch (error) {
    console.error("Failed to register commands:", error);
  }
}

// Event handlers
client.once(Events.ClientReady, (c) => {
  console.log(`🌸 Bloom Bot ready! Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "bloom") {
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case "queue":
        await interaction.reply({
          content: "📅 **Your Queue**\n\nNo scheduled posts yet.\n\nUse `/bloom schedule` to add content!",
          ephemeral: true,
        });
        break;

      case "schedule":
        const content = interaction.options.getString("content", true);
        const platforms = interaction.options.getString("platforms", true);
        const time = interaction.options.getString("time") || "immediately";

        await interaction.reply({
          content: `🌸 **Scheduling post**\n\n**Content:** ${content.slice(0, 100)}${content.length > 100 ? "..." : ""}\n**Platforms:** ${platforms}\n**Time:** ${time}\n\n_Processing..._`,
          ephemeral: true,
        });
        
        // TODO: Actually schedule via API
        break;

      case "status":
        await interaction.reply({
          content: "📊 **Post Status**\n\n✅ Published: 0\n⏳ Pending: 0\n❌ Failed: 0",
          ephemeral: true,
        });
        break;
    }
  }
});

// Start bot
async function start() {
  await registerCommands();
  await client.login(DISCORD_TOKEN);
}

start().catch(console.error);

export { client };
