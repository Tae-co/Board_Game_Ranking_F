import koCommon from './ko/common';
import koLogin from './ko/login';
import koLobby from './ko/lobby';
import koInvite from './ko/invite';
import koGameSelect from './ko/gameSelect';
import koScoreSheet from './ko/scoreSheet';
import koRanking from './ko/ranking';
import koProfile from './ko/profile';
import koCommunity from './ko/community';
import koAdmin from './ko/admin';
import koSeason from './ko/season';
import koErrors from './ko/errors';
import koPractice from './ko/practice';
import koHelp from './ko/help';
import koGuest from './ko/guest';

import enCommon from './en/common';
import enLogin from './en/login';
import enLobby from './en/lobby';
import enInvite from './en/invite';
import enGameSelect from './en/gameSelect';
import enScoreSheet from './en/scoreSheet';
import enRanking from './en/ranking';
import enProfile from './en/profile';
import enCommunity from './en/community';
import enAdmin from './en/admin';
import enSeason from './en/season';
import enErrors from './en/errors';
import enPractice from './en/practice';
import enHelp from './en/help';
import enGuest from './en/guest';

const translations = {
  ko: {
    common: koCommon,
    login: koLogin,
    lobby: koLobby,
    invite: koInvite,
    gameSelect: koGameSelect,
    scoreSheet: koScoreSheet,
    ranking: koRanking,
    profile: koProfile,
    community: koCommunity,
    admin: koAdmin,
    season: koSeason,
    errors: koErrors,
    practice: koPractice,
    help: koHelp,
    guest: koGuest,
  },
  en: {
    common: enCommon,
    login: enLogin,
    lobby: enLobby,
    invite: enInvite,
    gameSelect: enGameSelect,
    scoreSheet: enScoreSheet,
    ranking: enRanking,
    profile: enProfile,
    community: enCommunity,
    admin: enAdmin,
    season: enSeason,
    errors: enErrors,
    practice: enPractice,
    help: enHelp,
    guest: enGuest,
  },
};

export default translations;
