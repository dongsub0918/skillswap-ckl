import { Image } from 'expo-image';

import alert from '../../assets/icons/alert.svg';
import arrow from '../../assets/icons/arrow.svg';
import ban from '../../assets/icons/ban.svg';
import battery from '../../assets/icons/battery.svg';
import bell from '../../assets/icons/bell.svg';
import bike from '../../assets/icons/bike.svg';
import book from '../../assets/icons/book.svg';
import bulb from '../../assets/icons/bulb.svg';
import check from '../../assets/icons/check.svg';
import checkc from '../../assets/icons/checkc.svg';
import chef from '../../assets/icons/chef.svg';
import clock from '../../assets/icons/clock.svg';
import coins from '../../assets/icons/coins.svg';
import down from '../../assets/icons/down.svg';
import eyeoff from '../../assets/icons/eyeoff.svg';
import globe from '../../assets/icons/globe.svg';
import grid from '../../assets/icons/grid.svg';
import info from '../../assets/icons/info.svg';
import languages from '../../assets/icons/languages.svg';
import laptop from '../../assets/icons/laptop.svg';
import left from '../../assets/icons/left.svg';
import lock from '../../assets/icons/lock.svg';
import mail from '../../assets/icons/mail.svg';
import minus from '../../assets/icons/minus.svg';
import more from '../../assets/icons/more.svg';
import msg from '../../assets/icons/msg.svg';
import pin from '../../assets/icons/pin.svg';
import plus from '../../assets/icons/plus.svg';
import repeat from '../../assets/icons/repeat.svg';
import right from '../../assets/icons/right.svg';
import search from '../../assets/icons/search.svg';
import send from '../../assets/icons/send.svg';
import shield from '../../assets/icons/shield.svg';
import signal from '../../assets/icons/signal.svg';
import star from '../../assets/icons/star.svg';
import tierTrophy from '../../assets/icons/tier-trophy.svg';
import trophy from '../../assets/icons/trophy.svg';
import user from '../../assets/icons/user.svg';
import wifi from '../../assets/icons/wifi.svg';
import x from '../../assets/icons/x.svg';

const icons = {
  alert,
  arrow,
  ban,
  battery,
  bell,
  bike,
  book,
  bulb,
  check,
  checkc,
  chef,
  clock,
  coins,
  down,
  eyeoff,
  globe,
  grid,
  info,
  languages,
  laptop,
  left,
  lock,
  mail,
  minus,
  more,
  msg,
  pin,
  plus,
  repeat,
  right,
  search,
  send,
  shield,
  signal,
  star,
  tierTrophy,
  trophy,
  user,
  wifi,
  x,
} as const;

export type IconName = keyof typeof icons;

/** Icon names arrive as plain strings from Firestore (e.g. a board's icon). */
export function isIconName(name: string): name is IconName {
  return name in icons;
}

export function Icon({ name, size = 20, tint = '#0F766E' }: { name: IconName; size?: number; tint?: string }) {
  return <Image source={icons[name]} contentFit="contain" tintColor={tint} accessible={false}
    style={{ width: size, height: size, flexShrink: 0 }} testID={`icon:${name}`} />;
}
