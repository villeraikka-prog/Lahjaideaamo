import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataContext = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "data/casinos.js"), "utf8"), dataContext, {
  filename: "data/casinos.js"
});
const data = dataContext.window.CASINO_DATA;
const baseline = JSON.parse(readFileSync(path.join(root, "tests/fixtures/affiliate-url-baseline.json"), "utf8"));

const allowedTypes = new Set([
  "no-deposit-free-spins",
  "deposit-linked-free-spins",
  "deposit-bonus-with-spins",
  "deposit-cash-credit",
  "sportsbook-deposit-bonus",
  "sportsbook-free-bet",
  "deposit-required-free-spins",
  "unspecified"
]);
const allowedPlacements = new Set(["main", "deposit-add-on", "alternative-1", "alternative-2", "partner-card", "other"]);

function resolvePath(object, reference) {
  const tokens = [...reference.matchAll(/([^.[\]]+)|\[(\d+)\]/g)].map((match) => match[1] ?? Number(match[2]));
  return tokens.reduce((value, token) => value?.[token], object);
}

function validateOfferRecords(casinos, records) {
  const casinoById = new Map(casinos.map((casino) => [casino.id, casino]));
  const ids = new Set();
  assert.ok(Array.isArray(records) && records.length === 24, "Expected 19 retained and five restored no-deposit offer rows");

  for (const offer of records) {
    assert.match(offer.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Invalid offer ID: ${offer.id}`);
    assert.ok(!ids.has(offer.id), `Duplicate offer ID: ${offer.id}`);
    ids.add(offer.id);
    assert.ok(casinoById.has(offer.casinoId), `Unknown casino: ${offer.casinoId}`);
    assert.ok(allowedTypes.has(offer.offerType), `Unknown offer type: ${offer.offerType}`);
    assert.ok(allowedPlacements.has(offer.placement), `Unknown offer placement: ${offer.placement}`);
    assert.equal(offer.market, "FI", `${offer.id}: market must be explicit`);
    assert.equal(offer.currency, "EUR", `${offer.id}: currency must be explicit`);
    assert.ok(offer.sourceCopyPath, `${offer.id}: source copy path is required`);
    assert.ok(offer.affiliateDestinationPath, `${offer.id}: CTA destination must reference existing affiliate data`);
    assert.ok(!Object.hasOwn(offer, "referralUrl"), `${offer.id}: do not duplicate or relocate affiliate URLs`);
    assert.equal(typeof offer.officialCampaignTermsVerified, "boolean");
    assert.ok(Array.isArray(offer.missingInfo), `${offer.id}: missing facts must be explicit`);

    const casino = casinoById.get(offer.casinoId);
    const sourceCopy = resolvePath(casino, offer.sourceCopyPath);
    assert.ok(sourceCopy && (sourceCopy.display || sourceCopy.raw), `${offer.id}: source offer copy is missing`);
    const destination = resolvePath(casino, offer.affiliateDestinationPath);
    assert.match(destination ?? "", /^https:\/\//, `${offer.id}: existing CTA destination is missing or invalid`);
    const sourceNumbers = `${sourceCopy.display || ""} ${sourceCopy.raw || ""}`
      .match(/\d+(?:[ \u00a0]\d{3})*(?:[.,]\d+)?/g)
      ?.map((value) => Number(value.replace(/[ \u00a0]/g, "").replace(",", "."))) || [];
    for (const key of ["freeSpins", "spinValue", "bonusAmount", "bonusPercentage", "maxBonusAmount", "minimumDeposit", "freeBetAmount", "firstCustomerLimit", "issueWithinBusinessDays"]) {
      if (offer[key] !== null && offer[key] !== undefined) {
        if (key === "minimumDeposit" && Array.isArray(offer.depositStages)) continue;
        assert.ok(sourceNumbers.includes(offer[key]), `${offer.id}: normalized ${key} does not match referenced source copy`);
      }
    }

    for (const key of ["depositRequired", "depositRequiredForMainOffer", "isFreeSpins", "bonusCodeRequired", "registrationRequired", "newCustomersOnly"]) {
      assert.ok(offer[key] === null || typeof offer[key] === "boolean", `${offer.id}: ${key} must be boolean or null`);
    }
    for (const key of ["freeSpins", "spinValue", "bonusAmount", "bonusPercentage", "maxBonusAmount", "minimumDeposit", "wageringMultiplier", "maxWin", "maximumBet", "expirationDays", "freeBetAmount", "firstCustomerLimit", "issueWithinBusinessDays"]) {
      assert.ok(offer[key] === null || offer[key] === undefined || (typeof offer[key] === "number" && Number.isFinite(offer[key]) && offer[key] >= 0), `${offer.id}: invalid ${key}`);
    }
    if (offer.bonusPercentage !== null && offer.bonusPercentage !== undefined) assert.ok(offer.bonusPercentage <= 1000, `${offer.id}: implausible bonus percentage`);
    if (offer.spinValue !== null && offer.spinValue !== undefined) assert.ok(offer.spinValue > 0, `${offer.id}: spin value must be positive when known`);
    if (offer.wageringMultiplier !== null) {
      assert.ok(offer.wageringMultiplier > 0, `${offer.id}: unknown wagering must be null, not 0`);
      if (!offer.wageringBasis || !offer.wageringAppliesTo) {
        assert.equal(offer.sourceType, "user-supplied-campaign-description", `${offer.id}: only supplied campaign terms may leave the calculation base unspecified`);
        assert.equal(offer.officialTermsStatus, "user-supplied-only", `${offer.id}: externally unverified terms must be labelled as supplied-only`);
        assert.equal(offer.wageringBasisDisclosure, "not-provided", `${offer.id}: missing calculation base must remain explicitly unknown`);
      }
    }
    if (offer.wageringStatement) {
      assert.ok(offer.wageringStatementSource, `${offer.id}: a wagering statement needs a provenance note`);
      if (!offer.officialCampaignTermsVerified && offer.sourceType !== "user-supplied-campaign-description") {
        assert.equal(offer.wageringMultiplier, null, `${offer.id}: an unverified statement cannot become a numeric wagering fact`);
      }
    }
    if (offer.officialCampaignTermsVerified) {
      assert.equal(offer.termsSource?.campaignSpecific, true, `${offer.id}: campaign verification requires campaign-specific terms`);
    }

    if (offer.offerType === "no-deposit-free-spins") {
      assert.equal(offer.placement, "main");
      assert.equal(offer.depositRequired, false, `${offer.id}: no-deposit offer cannot require a deposit`);
      assert.equal(offer.depositRequiredForMainOffer, false);
      assert.ok(Number.isInteger(offer.freeSpins) && offer.freeSpins > 0);
      assert.equal(offer.minimumDeposit, null);
    } else if (offer.offerType === "deposit-linked-free-spins") {
      assert.equal(offer.placement, "deposit-add-on");
      assert.equal(offer.depositRequired, true, `${offer.id}: deposit add-on must require a deposit`);
      assert.equal(offer.depositRequiredForMainOffer, true);
      assert.ok(Number.isInteger(offer.freeSpins) && offer.freeSpins > 0);
      assert.ok(offer.minimumDeposit === null || offer.minimumDeposit > 0);
    } else if (offer.offerType === "deposit-bonus-with-spins") {
      assert.equal(offer.depositRequired, true);
      assert.equal(offer.depositRequiredForMainOffer, true);
      assert.ok(Number.isInteger(offer.freeSpins) && offer.freeSpins > 0);
      assert.ok(offer.bonusPercentage !== null || offer.bonusAmount !== null);
      if (offer.casinoId === "bitkingz") {
        assert.equal(offer.id, "bitkingz-first-deposit-150-bonus-100-spins");
        assert.equal(offer.campaignName, "Ensimmäisen talletuksen bonus");
        assert.equal(offer.presentationType, "single-bonus-free-spins");
        assert.equal(offer.bonusPercentage, 150);
        assert.equal(offer.maxBonusAmount, 1000);
        assert.equal(offer.minimumDeposit, 20);
        assert.equal(offer.bonusCode, "BK1");
        assert.equal(offer.freeSpins, 100);
        assert.equal(offer.freeSpinsPerDay, 50);
        assert.equal(offer.freeSpinsDistributionDays, 2);
        assert.equal(offer.gameName, "John Hunter and the Mayan Gods");
        assert.equal(offer.gameProvider, "Pragmatic Play");
        assert.equal(offer.freeSpinsActivationHours, 24);
        assert.equal(offer.freeSpinsValidityDays, 7);
        assert.equal(offer.cashBonusValidityMonths, 1);
        assert.equal(offer.expirationDays, null);
        assert.equal(offer.wageringMultiplier, 45);
        assert.equal(offer.wageringBasis, "bonus_and_free_spins");
        assert.equal(offer.wageringAppliesTo, "bonus_and_free_spins");
        assert.equal(offer.maximumBet, 5);
        assert.equal(offer.eligibleCustomerType, "first-deposit-only");
        assert.equal(offer.bonusCodeRequired, true);
        assert.equal(offer.freeSpinsFallbackDescription, "Jos John Hunter and the Mayan Gods ei ole pelaajan käytettävissä, kasino hyvittää kierrokset toisessa tuetussa pelissä.");
        assert.equal(offer.marketAvailability.status, "user-confirmed");
        assert.equal(offer.marketAvailability.market, "FI");
        assert.equal(offer.marketAvailability.confirmedAt, "2026-11-03");
        assert.equal(offer.sourceType, "user-supplied-campaign-description");
        assert.equal(offer.sourceCapturedAt, "2026-11-03");
        assert.equal(offer.officialTermsStatus, "user-supplied-only");
      }
      if (offer.casinoId === "luckywins") {
        assert.equal(offer.placement, "partner-card");
        assert.equal(offer.presentationType, "alternative-welcome-package");
        assert.equal(offer.presentationGroupId, "luckywins-welcome-packages");
        assert.equal(offer.freeSpins, 100);
        assert.equal(offer.spinValue, 0.1);
        assert.equal(offer.freeSpinsNominalValue, 10);
        assert.equal(offer.wageringMultiplier, 40);
        assert.equal(offer.wageringBasis, null, "Do not invent Lucky Wins' rollover calculation base");
        assert.equal(offer.wageringAppliesTo, null, "Do not invent the Lucky Wins rollover scope");
        assert.equal(offer.wageringBasisDisclosure, "not-provided");
        assert.equal(offer.maximumWinMultiplier, 5);
        assert.equal(offer.maximumWinBasis, "bonus");
        assert.deepEqual(JSON.parse(JSON.stringify(offer.freeSpinsGames)), ["Gold Rush with Johnny Cash", "Big Bass Splash"]);
        assert.equal(offer.freeSpinsGameAssignment, "location-dependent");
        assert.equal(offer.freeSpinsGameSelectionByUser, false);
        assert.equal(offer.bonusCodeRequired, false);
        assert.equal(offer.bonusCode, null);
        assert.equal(offer.bonusAddedAutomatically, true);
        assert.equal(offer.marketAvailability.status, "user-confirmed");
        assert.equal(offer.marketAvailability.market, "FI");
        assert.equal(offer.marketAvailability.confirmedAt, "2026-11-03");
        assert.equal(offer.expirationDays, null);
        if (offer.id === "luckywins-welcome-package-100-percent") {
          assert.equal(offer.minimumDeposit, 20);
          assert.equal(offer.bonusPercentage, 100);
          assert.equal(offer.maxBonusAmount, 1000);
          assert.equal(offer.cashbackPercentage, null);
          assert.equal(offer.cashbackFrequency, null);
          assert.equal(offer.cashbackDurationDays, null);
        } else {
          assert.equal(offer.id, "luckywins-welcome-package-150-percent-cashback");
          assert.equal(offer.minimumDeposit, 100);
          assert.equal(offer.bonusPercentage, 150);
          assert.equal(offer.maxBonusAmount, 1500);
          assert.equal(offer.cashbackPercentage, 5);
          assert.equal(offer.cashbackFrequency, "daily");
          assert.equal(offer.cashbackDurationDays, 7);
        }
      }
      if (offer.casinoId === "ibet") {
        assert.equal(offer.id, "ibet-casino-two-stage-welcome");
        assert.equal(offer.presentationType, "ibet-casino-two-stage");
        assert.equal(offer.placement, "partner-card");
        assert.equal(offer.freeSpins, 10);
        assert.equal(offer.spinValue, 1);
        assert.equal(offer.bonusPercentage, 100);
        assert.equal(offer.maxBonusAmount, 200);
        assert.equal(offer.minimumDeposit, null, "Keep the two stage-specific minimums separate");
        assert.deepEqual(JSON.parse(JSON.stringify(offer.depositStages)), [
          { stage: 1, label: "Ensimmäinen talletus", minimumDeposit: 10, freeSpins: 10, spinValue: 1, gameName: "Gates of Olympus" },
          { stage: 2, label: "Toinen talletus", minimumDeposit: 20, bonusPercentage: 100, maxBonusAmount: 200 }
        ]);
        assert.deepEqual(JSON.parse(JSON.stringify(offer.bonusExample)), { depositAmount: 100, bonusAmount: 100, totalPlayableAmount: 200 });
        assert.equal(offer.wageringMultiplier, 40);
        assert.equal(offer.maximumWithdrawableWinnings, 2000);
        assert.equal(offer.maximumBet, 5);
        assert.equal(offer.claimWithinDays, 30);
        assert.deepEqual(JSON.parse(JSON.stringify(offer.excludedDepositMethods)), ["Neteller", "Skrill"]);
        assert.equal(offer.officialTermsStatus, "user-supplied-only");
        assert.ok(offer.missingInfo.some((item) => item.includes("ristiriita")));
      }
    } else if (offer.offerType === "deposit-cash-credit") {
      assert.equal(offer.depositRequired, true);
      assert.equal(offer.depositRequiredForMainOffer, true);
      assert.ok(offer.bonusAmount > 0);
      assert.ok(offer.minimumDeposit === null || offer.minimumDeposit > 0);
    } else if (offer.offerType === "sportsbook-deposit-bonus") {
      assert.equal(offer.placement, "partner-card");
      assert.equal(offer.depositRequired, true);
      assert.equal(offer.isFreeSpins, false);
      assert.equal(offer.wageringBasis, "deposit_plus_bonus");
      if (offer.casinoId === "ninjacasino") {
        assert.equal(offer.exactDepositOptions.length, 3);
        for (const option of offer.exactDepositOptions) {
          assert.equal(option.wageringBaseAmount, option.depositAmount + option.bonusAmount);
          assert.equal(option.wageringRequirementAmount, option.wageringBaseAmount * option.wageringMultiplier);
        }
        assert.deepEqual(JSON.parse(JSON.stringify(offer.exactDepositOptions.map(({ depositAmount, bonusAmount, bonusPercentage, wageringMultiplier, wageringRequirementAmount }) => ({ depositAmount, bonusAmount, bonusPercentage, wageringMultiplier, wageringRequirementAmount })))), [
          { depositAmount: 10, bonusAmount: 10, bonusPercentage: 100, wageringMultiplier: 1, wageringRequirementAmount: 20 },
          { depositAmount: 20, bonusAmount: 30, bonusPercentage: 150, wageringMultiplier: 5, wageringRequirementAmount: 250 },
          { depositAmount: 30, bonusAmount: 60, bonusPercentage: 200, wageringMultiplier: 10, wageringRequirementAmount: 900 }
        ]);
        assert.equal(offer.validityEnd, "2027-01-10T23:59");
        assert.equal(offer.expiryDays, 30);
        assert.equal(offer.eligibleSportsBetTypes[0].minimumOdds, 1.7);
        assert.equal(offer.eligibleSportsBetTypes[1].minimumOddsPerSelection, 1.5);
      } else {
        assert.equal(offer.presentationType, "sportsbook-code-bonus");
        assert.ok(offer.bonusCode && offer.minimumDeposit > 0 && offer.minimumOdds > 1);
        assert.ok(offer.termsSource || offer.officialTermsStatus === "user-supplied-only");
        if (offer.casinoId === "pribet") {
          assert.equal(offer.bonusCode, "PRIBET100");
          assert.equal(offer.maximumCountedBetPercentageOfBonus, 50);
          assert.equal(offer.validityEnd, "2026-12-31");
          assert.ok(offer.restrictedMarkets.includes("Kaikki NHL-markkinat"));
        }
        if (offer.casinoId === "zodiacbet") {
          assert.equal(offer.bonusCode, "ZB200S");
          assert.equal(offer.restrictionsProvided, false);
          assert.ok(offer.missingInfo.some((item) => item.includes("vetokäytännöt")));
        }
      }
    } else if (offer.offerType === "sportsbook-free-bet") {
      assert.equal(offer.id, "ibet-sportsbook-50-free-bet");
      assert.equal(offer.placement, "partner-card");
      assert.equal(offer.casinoId, "ibet");
      assert.equal(offer.freeBetAmount, 50);
      assert.equal(offer.firstCustomerLimit, 1000);
      assert.equal(offer.minimumDeposit, 25);
      assert.equal(offer.issueWithinBusinessDays, 3);
      assert.equal(offer.wageringStatement, "Ilmaisvedossa ei ole kierrätysvaatimusta.");
      assert.equal(offer.activationMethod, "vetokupongista");
      assert.equal(offer.requiresAtLeastOneSportsBet, true);
      assert.equal(offer.canCombineWithWelcomeBonus, true);
      assert.equal(offer.countsTowardWelcomeBonusWagering, false);
      assert.equal(offer.officialTermsStatus, "user-supplied-only");
    } else if (offer.offerType === "deposit-required-free-spins") {
      assert.equal(offer.placement, "partner-card");
      assert.equal(offer.depositRequired, true);
      assert.equal(offer.newCustomersOnly, true);
      if (offer.presentationType === "tiered-wager-free-spins") {
        const expected = {
          casinofriday: {
            referralUrl: "https://go.funnz.partners/visit/?bta=38600&brand=casinofriday",
            freeSpins: 100,
            maxFreeSpins: 200,
            freeSpinsNominalValue: 70,
            thresholds: [[20, 99, 0.1], [100, 249, 0.2], [250, null, 0.5]],
            secondDepositMinimum: 20,
            qualifyingFirstDeposit: 250
          },
          shotz: {
            referralUrl: "https://go.funnz.partners/visit/?bta=38600&brand=shotz",
            freeSpins: 100,
            maxFreeSpins: 200,
            freeSpinsNominalValue: 70,
            thresholds: [[20, 149, 0.1], [150, 299, 0.2], [300, null, 0.5]],
            secondDepositMinimum: 20,
            qualifyingFirstDeposit: 300
          },
          pelipeto: {
            referralUrl: "https://go.funnz.partners/visit/?bta=38600&brand=pelipeto",
            freeSpins: 50,
            maxFreeSpins: 50,
            freeSpinsNominalValue: 25,
            thresholds: [[20, 49, 0.1], [50, 99, 0.2], [100, null, 0.5]],
            secondDepositMinimum: null,
            qualifyingFirstDeposit: null
          }
        }[offer.casinoId];
        assert.ok(expected, `${offer.id}: unexpected tiered free-spin partner`);
        const partner = casinoById.get(offer.casinoId);
        assert.equal(partner.referralUrl, expected.referralUrl);
        assert.equal(offer.id, `${offer.casinoId}-tiered-wager-free-spins`);
        assert.equal(offer.freeSpins, expected.freeSpins);
        assert.equal(offer.maxFreeSpins, expected.maxFreeSpins);
        assert.equal(offer.freeSpinsNominalValue, expected.freeSpinsNominalValue);
        assert.deepEqual(JSON.parse(JSON.stringify(offer.depositStages.map(({ minimumDeposit, maximumDeposit, spinValue }) => [minimumDeposit, maximumDeposit, spinValue]))), expected.thresholds);
        assert.equal(offer.secondDepositOffer?.minimumDeposit ?? null, expected.secondDepositMinimum);
        assert.equal(offer.secondDepositOffer?.firstDepositMinimum ?? null, expected.qualifyingFirstDeposit);
        assert.equal(offer.minimumDeposit, 20);
        assert.equal(offer.wageringMultiplier, 1);
        assert.equal(offer.wageringBasis, "deposit");
        assert.equal(offer.wageringAppliesTo, "deposit");
        assert.equal(offer.freeSpinsWageringFree, true);
        assert.equal(offer.freeSpinsWageringMultiplier, 0);
        assert.equal(offer.freeSpinsValidityHours, 24);
        assert.equal(offer.minimumWithdrawal, 20);
        assert.equal(offer.officialTermsStatus, "user-supplied-only");
        assert.equal(offer.officialCampaignTermsVerified, false);
        assert.equal(offer.sourceType, "user-supplied-campaign-description");
        assert.ok(offer.missingInfo.some((item) => item.includes("Suomen markkinan saatavuutta ei vahvistettu")));
      } else if (offer.casinoId === "boostcasino") {
        assert.equal(offer.minimumDeposit, 30);
        assert.equal(offer.freeSpins, 100);
        assert.equal(offer.spinValue, 0.2);
        assert.equal(offer.gameName, "Razor Ways");
        assert.equal(offer.wageringMultiplier, 30);
        assert.equal(offer.wageringBasis, "winnings_generated_from_free_spins");
        assert.equal(offer.wageringAppliesTo, "winnings_generated_from_free_spins");
        assert.equal(offer.maximumWithdrawableWinnings, 1000);
        assert.equal(offer.maximumBet, 5);
        assert.equal(offer.maximumBetContribution, 1);
        assert.equal(offer.slotContributionPercentage, 100);
        assert.equal(offer.freeSpinsNominalValue, 20);
        assert.ok(Array.isArray(offer.excludedGames) && offer.excludedGames.length === 203, "Preserve the full supplied exclusion list, including duplicate entries");
        assert.equal(offer.excludedGames.filter((game) => game === "Spaceman").length, 2);
        assert.equal(offer.excludedGames.filter((game) => game === "Colors").length, 2);
        assert.equal(offer.excludedGames.filter((game) => game === "Marching Legions").length, 2);
        assert.ok(offer.excludedGames.includes("Bass Cash Diamond X UP (?)"));
        assert.ok(offer.excludedGames.includes("The Good, the Bad & the SuperSlice"));
        assert.equal(offer.gameUrl, "https://www.boostcasino.com/slots/razor-ways");
        assert.equal(offer.termsUrl, "https://www.boostcasino.com/terms");
      } else {
        assert.equal(offer.casinoId, "douppi");
        assert.equal(offer.freeSpins, 120);
        assert.equal(offer.cashbackPercentage, 10);
        assert.equal(offer.freeSpinsValidityHours, 24);
        assert.equal(offer.officialTermsStatus, "campaign-specific");
        assert.equal(offer.bonusCashWageringMultiplier, 35);
        assert.ok(offer.missingInfo.some((item) => item.includes("35x")));
      }
    } else {
      assert.equal(offer.casinoId, "spinfever", "Only the ambiguous supplied SpinFever copy is currently unclassified");
      for (const key of ["depositRequired", "isFreeSpins", "freeSpins", "spinValue", "bonusAmount", "bonusPercentage", "minimumDeposit", "wageringMultiplier"]) {
        assert.equal(offer[key], null, `${offer.id}: do not normalize an ambiguous claim into ${key}`);
      }
    }

    if (offer.officialTermsStatus === "general-only") {
      assert.ok(offer.termsSource?.url, `${offer.id}: general terms source URL is missing`);
      assert.equal(offer.termsSource.type, "official-general-terms");
      assert.equal(offer.termsSource.campaignSpecific, false);
      assert.equal(offer.officialCampaignTermsVerified, false, `${offer.id}: general terms do not verify the campaign`);
    } else if (offer.officialTermsStatus === "related-unresolved") {
      assert.ok(offer.termsSource?.url, `${offer.id}: related official source URL is missing`);
      assert.equal(offer.termsSource.campaignSpecific, false);
      assert.equal(offer.officialCampaignTermsVerified, false);
      assert.ok(offer.termsSource.note, `${offer.id}: unresolved source relationship must be documented`);
    } else if (offer.officialTermsStatus === "not-found") {
      assert.equal(offer.termsSource, null, `${offer.id}: do not represent an unverified candidate as a terms link`);
    } else if (offer.officialTermsStatus === "user-supplied-only") {
      assert.equal(offer.termsSource, null, `${offer.id}: supplied campaign copy is not an official terms URL`);
      assert.equal(offer.officialCampaignTermsVerified, false, `${offer.id}: supplied copy is not externally verified`);
      assert.equal(offer.sourceType, "user-supplied-campaign-description");
      assert.match(offer.sourceCapturedAt, /^\d{4}-\d{2}-\d{2}$/);
    } else if (offer.officialTermsStatus === "campaign-specific") {
      assert.equal(offer.officialCampaignTermsVerified, true, `${offer.id}: campaign-specific status requires verified campaign terms`);
      assert.equal(offer.termsSource?.type, "official-campaign-terms", `${offer.id}: campaign terms source type is missing`);
      assert.equal(offer.termsSource?.campaignSpecific, true, `${offer.id}: campaign terms must be explicitly specific`);
      assert.ok(offer.termsSource?.url && offer.termsSource?.checkedAt, `${offer.id}: campaign source URL and checked date are required`);
    } else {
      assert.fail(`${offer.id}: invalid official terms status`);
    }
  }

  const noDepositOffers = records.filter(({ offerType }) => offerType === "no-deposit-free-spins");
  assert.equal(noDepositOffers.length, 5);
  assert.deepEqual(JSON.parse(JSON.stringify(noDepositOffers.map(({ casinoId }) => casinoId).sort())), ["bigwin", "pelikaani", "pelikioski", "pottila", "spinokkio"]);
  assert.equal(records.filter(({ offerType }) => offerType === "deposit-linked-free-spins").length, 0);
  assert.equal(records.filter(({ offerType }) => offerType === "deposit-bonus-with-spins").length, 8);
  assert.equal(records.filter(({ offerType }) => offerType === "deposit-cash-credit").length, 1);
  assert.equal(records.filter(({ offerType }) => offerType === "sportsbook-deposit-bonus").length, 3);
  assert.equal(records.filter(({ offerType }) => offerType === "sportsbook-free-bet").length, 1);
  assert.equal(records.filter(({ offerType }) => offerType === "deposit-required-free-spins").length, 5);
  assert.equal(records.filter(({ offerType }) => offerType === "unspecified").length, 1);
}

function extractCtas(file, route) {
  const html = readFileSync(file, "utf8");
  const ctas = [];
  for (const card of html.matchAll(/<article class="casino-card" data-casino-id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    for (const match of card[2].matchAll(/<a class="card-cta" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)) {
      const attributes = match[2];
      ctas.push({
        route,
        casinoId: card[1],
        label: match[3].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
        href: match[1],
        target: /\btarget="([^"]*)"/.exec(attributes)?.[1] ?? null,
        rel: /\brel="([^"]*)"/.exec(attributes)?.[1] ?? null,
        markup: match[0].replace(/\r\n/g, "\n")
      });
    }
  }
  return ctas;
}

function extractPartnerCtas(file) {
  const html = readFileSync(file, "utf8");
  const ctas = [];
  for (const card of html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)) {
    if (!/\bclass="[^"]*\b(?:partner-card|home-deposit-feature)\b/.test(card[1])) continue;
    const casinoId = /\bdata-partner-id="([^"]+)"/.exec(card[1])?.[1];
    for (const match of card[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/g)) {
      if (!/partner-card-cta|home-deposit-feature-ref/.test(match[1])) continue;
      ctas.push({
        casinoId,
        href: (/\bhref="([^"]+)"/.exec(match[1])?.[1] ?? "").replace(/&amp;/g, "&"),
        label: match[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
        target: /\btarget="([^"]*)"/.exec(match[1])?.[1] ?? null,
        rel: /\brel="([^"]*)"/.exec(match[1])?.[1] ?? null,
        markup: match[0].replace(/\r\n/g, "\n")
      });
    }
  }
  return ctas;
}

function validateAffiliateBaseline() {
  const baselineCasinoIds = new Set(Object.keys(baseline.sourceTargets));
  const sourceTargets = Object.fromEntries(data.casinos.filter((casino) => baselineCasinoIds.has(casino.id)).map((casino) => [casino.id, {
    referralUrl: casino.referralUrl ?? null,
    depositOffers: Array.isArray(casino.depositOffers) ? casino.depositOffers.map((offer) => offer.referralUrl ?? null) : null
  }]));
  assert.equal(JSON.stringify(sourceTargets), JSON.stringify(baseline.sourceTargets), "A central affiliate URL or its offer mapping changed");
  const preservedHomepageIds = new Set(["spinfever"]);
  const homepageCtas = extractCtas(path.join(root, "index.html"), "/").filter(({ casinoId }) => preservedHomepageIds.has(casinoId));
  const expectedHomepageCtas = baseline.ctas.filter((cta) => cta.route === "/" && preservedHomepageIds.has(cta.casinoId));
  assert.equal(homepageCtas.length, expectedHomepageCtas.length, "SpinFever homepage CTA count changed");
  for (const expected of expectedHomepageCtas) {
    const actual = homepageCtas.find((cta) => cta.casinoId === expected.casinoId);
    assert.ok(actual, `${expected.casinoId}: homepage CTA is missing`);
    for (const field of ["href", "target", "rel"]) assert.equal(actual[field], expected[field], `${expected.casinoId}: homepage CTA ${field} changed`);
    const casino = data.casinos.find(({ id }) => id === expected.casinoId);
    assert.equal(actual.label, `Katso tarjous: ${casino.name} ↗`, `${expected.casinoId}: secondary homepage CTA should name its destination`);
  }
  const homepage = readFileSync(path.join(root, "index.html"), "utf8");
  const bonus = readFileSync(path.join(root, "kasinobonukset/index.html"), "utf8");
  const freeSpins = readFileSync(path.join(root, "ilmaiskierrokset/index.html"), "utf8");
  assert.doesNotMatch(homepage, /offer-comparison-card|offer-addons-disclosure/);
  assert.equal(extractCtas(path.join(root, "kasinobonukset/index.html"), "/kasinobonukset/").length, 0, "Bonus landing must not show legacy category offer CTAs");
  const configuredDestinations = new Set(data.offerRecords.filter((offer) => offer.placement === "partner-card").map((offer) => {
    const casino = data.casinos.find(({ id }) => id === offer.casinoId);
    return resolvePath(casino, offer.affiliateDestinationPath);
  }));
  for (const [page, html] of [["homepage", homepage], ["bonus page", bonus]]) {
    const partnerCtas = extractPartnerCtas(page === "homepage" ? path.join(root, "index.html") : path.join(root, "kasinobonukset/index.html"));
    const expectedCount = page === "homepage"
      ? data.offerRecords.filter((offer) => offer.homepageFeature).length
      : new Set(data.offerRecords.filter((offer) => offer.placement === "partner-card" && !offer.offerType.startsWith("sportsbook-")).map((offer) => offer.casinoId)).size
        + data.offerRecords.filter((offer) => offer.placement === "partner-card" && offer.offerType.startsWith("sportsbook-")).length;
    assert.equal(partnerCtas.length, expectedCount, `${page}: partner CTA count must match configured offer presentation`);
    for (const cta of partnerCtas) {
      assert.ok(data.casinos.some(({ id }) => id === cta.casinoId), `${page}: partner profile is missing`);
      assert.ok(configuredDestinations.has(cta.href), `${page}: CTA must use its central offer destination`);
      assert.equal(cta.target, "_blank", `${page}: partner CTA should open a new tab`);
      assert.equal(cta.rel, "nofollow sponsored noopener noreferrer", `${page}: affiliate rel changed`);
    }
    assert.doesNotMatch(html, /Pottila|Spinokkio|Pelikioski|Pelikaani|BigWin/i, `${page}: free-spins-only casino leaked into this route`);
  }
  const expectedLegacyRefs = {
    spinokkio: "https://4pk.me/s?ref=nrvgkh9",
    pottila: "https://4pk.me/o?ref=zxrbx2b",
    bigwin: "https://4pk.me/b?ref=58a5dde",
    pelikaani: "https://4pk.me/e?ref=5rmy4cj",
    pelikioski: "https://4pk.me/p?ref=m0m0gjw"
  };
  const freeSpinCtas = extractCtas(path.join(root, "ilmaiskierrokset/index.html"), "/ilmaiskierrokset/");
  for (const [casinoId, href] of Object.entries(expectedLegacyRefs)) {
    const casino = data.casinos.find(({ id }) => id === casinoId);
    const offer = data.offerRecords.find((entry) => entry.casinoId === casinoId && entry.offerType === "no-deposit-free-spins");
    const cta = freeSpinCtas.find((entry) => entry.casinoId === casinoId);
    assert.ok(casino && offer && cta, `${casinoId}: free-spins profile, offer record, and CTA must be present`);
    assert.deepEqual(JSON.parse(JSON.stringify(casino.pageTypes)), ["free-spins"]);
    assert.equal(offer.freeSpins, 20);
    assert.equal(cta.href, href, `${casinoId}: exact historic REF link must be preserved`);
    assert.equal(cta.target, "_blank");
    assert.equal(cta.rel, "nofollow sponsored noopener noreferrer");
    assert.equal(cta.label, `Katso tarjous: ${casino.name} ↗`);
  }
  for (const offer of data.offerRecords) {
    const casino = data.casinos.find(({ id }) => id === offer.casinoId);
    const destination = resolvePath(casino, offer.affiliateDestinationPath);
    assert.ok(destination, "Affiliate destination reference no longer resolves");
  }
}

validateOfferRecords(data.casinos, data.offerRecords);
assert.equal(data.offerModelVersion, "1.4", "Offer schema version must reflect the expanded partner offer model");
validateAffiliateBaseline();

const clone = () => JSON.parse(JSON.stringify(data.offerRecords));
const mustReject = (records, message) => assert.throws(() => validateOfferRecords(data.casinos, records), undefined, message);

let changed = clone();
changed[0].id = "BAD ID";
mustReject(changed, "Reject malformed offer IDs");

changed = clone();
changed.find((offer) => offer.id === "boostcasino-razor-ways-free-spins").depositRequired = false;
mustReject(changed, "Reject a deposit-required offer without a deposit requirement");

changed = clone();
changed[1].wageringMultiplier = 0;
mustReject(changed, "Reject a zero multiplier without evidence; unknown is null");

changed = clone();
changed.find((offer) => offer.officialTermsStatus === "campaign-specific").termsSource = null;
mustReject(changed, "Reject a missing campaign terms source when status claims campaign verification");

changed = clone();
changed.find((offer) => offer.offerType === "deposit-required-free-spins").offerType = "no-deposit-free-spins";
mustReject(changed, "Reject a deposit add-on that contradicts the no-deposit offer classification");

console.log(`Offer model passed: ${data.offerRecords.length} offer records; central homepage destinations, tiered deposit offers, SpinFever's legacy CTA, and partner CTAs are validated.`);
