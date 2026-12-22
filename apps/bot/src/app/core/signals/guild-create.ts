import { guild as guildTable } from '@repo/database';
import { Links } from '@repo/shared/constants';
import { stripIndents } from 'common-tags';
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  Events,
  HeadingLevel,
  heading,
  hyperlink,
  inlineCode,
  MessageFlags,
  SeparatorBuilder,
  SeparatorSpacingSize,
  TextDisplayBuilder,
} from 'discord.js';
import { execute, Signal } from 'sunar';
import { getAppEmoji, Success } from '@/src/constants/emoji';
import { db } from '@/src/lib/db';
import { sendWelcomeMessage } from '../send-welcome-message';

export const signal = new Signal(Events.GuildCreate);

execute(signal, async (guild) => {
  await db.insert(guildTable).values({ id: guild.id }).onConflictDoNothing();

  await sendWelcomeMessage(guild, {
    components: [
      new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            heading(
              `${getAppEmoji(Success.circleCheck)} ${inlineCode(guild.name)} の追加に成功しました！`,
              HeadingLevel.Three,
            ),
          ),
        )
        .addSeparatorComponents(
          new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false),
        )
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            stripIndents`
            ${guild.client.user.username}を導入していただきありがとうございます。
            搭載されている一部機能を使用するためには、${hyperlink('ダッシュボード', `${Links.Dashboard}/guilds/${guild.id}`)}から設定を行う必要があります。
            それぞれの機能の詳細については、${hyperlink('ドキュメント', Links.Docs)}を閲覧してください。
          `,
          ),
        )
        .addSeparatorComponents(
          new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false),
        )
        .addActionRowComponents(
          new ActionRowBuilder<ButtonBuilder>().setComponents(
            new ButtonBuilder()
              .setLabel('サポートサーバーに参加する')
              .setURL(Links.SupportServer)
              .setStyle(ButtonStyle.Link),
          ),
        ),
    ],
    flags: MessageFlags.IsComponentsV2,
  });
});
