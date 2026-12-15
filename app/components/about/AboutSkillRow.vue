<script setup lang="ts">
import type { AboutSkill } from '~/types/wp';
import { padCaseIndex } from '~/domain/portfolio/presentation';
import { fixOrphanPrepositions } from '~/domain/wp';

defineProps<{
  skill: AboutSkill;
  index: number;
}>();
</script>

<template>
  <li class="archive-row archive-row--detail">
    <div class="archive-row__link">
      <div class="archive-row__index">
        <span class="archive-row__meta" aria-hidden="true">
          {{ padCaseIndex(index) }}
          <span class="archive-row__line" aria-hidden="true" />
        </span>
        <h3 v-if="skill.title" class="archive-row__title">
          {{ fixOrphanPrepositions(skill.title) }}
        </h3>
      </div>
      <div
        v-if="skill.textHtml"
        class="archive-row__copy case-content__prose"
        v-html="skill.textHtml"
      />
    </div>
  </li>
</template>
