
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const CHANNEL_ID = process.env.CHANNEL_ID;

let updating = false;

async function updateRoles(guild) {
  if (updating) return;
  updating = true;

  try {
    const channel = await client.channels.fetch(CHANNEL_ID);
    if (!channel || !channel.isTextBased()) return;

    const roles = await guild.roles.fetch();

    const description = roles
      .sort((a, b) => b.position - a.position)
      .map(role => {
        const color = role.hexColor === '#000000'
          ? 'Sem cor'
          : role.hexColor;

        return `• **${role.name}** — ${color}`;
      })
      .join('\n');

    const embed = new EmbedBuilder()
      .setTitle('📋 CARGOS DO SERVIDOR')
      .setDescription(description.slice(0, 4000) || 'Nenhum cargo encontrado.')
      .setColor(0x5865F2)
      .setFooter({ text: 'Lista atualizada automaticamente' })
      .setTimestamp();

    const messages = await channel.messages.fetch({ limit: 100 });
    const previous = messages.find(
      msg => msg.author.id === client.user.id
    );

    if (previous) {
      await previous.edit({ embeds: [embed] });
    } else {
      await channel.send({ embeds: [embed] });
    }
  } catch (error) {
    console.error('Erro ao atualizar cargos:', error);
  } finally {
    updating = false;
  }
}

client.once('ready', async () => {
  console.log(`Bot conectado: ${client.user.tag}`);

  for (const guild of client.guilds.cache.values()) {
    await updateRoles(guild);
  }
});

client.on('roleCreate', role => updateRoles(role.guild));
client.on('roleDelete', role => updateRoles(role.guild));
client.on('roleUpdate', (oldRole, newRole) => updateRoles(newRole.guild));

client.login(process.env.DISCORD_TOKEN);
