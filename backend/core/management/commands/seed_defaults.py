from django.core.management.base import BaseCommand

from core.models import JournalCategory, SupportCircle

# Created in the same order as JournalCategory.CATEGORY_CHOICES,
# so a fresh database gives them IDs 1 to 6 in this order.
JOURNAL_CATEGORIES = [
    ('daily', 'Everyday thoughts, feelings and events.', '\U0001F4D3'),
    ('pain', 'Difficult experiences you want to process and let go of.', '\U0001F327\ufe0f'),
    ('growth', 'Lessons you have learned and ways you have changed.', '\U0001F331'),
    ('victory', 'Wins, big and small, worth remembering.', '\U0001F3C6'),
    ('gratitude', 'People and moments you are thankful for.', '\U0001F64F'),
    ('future', 'Letters to your future self.', '\u2709\ufe0f'),
]

# (category, name, icon, description)
SUPPORT_CIRCLES = [
    ('Mental Health Support', 'Anxiety Support', '\U0001F630',
     'A peer space for people coping with anxiety and constant worry.'),
    ('Mental Health Support', 'Mindfulness', '\U0001F9D8',
     'Share calming practices and keep each other consistent.'),
    ('Mental Health Support', 'Healing Journey', '\U0001F49D',
     'For people working through difficult times at their own pace.'),
    ('Mental Health Support', 'Self-Esteem', '\U0001F31F',
     'Building confidence and a kinder inner voice, together.'),

    ('Relationships', 'Heartbreak Recovery', '\U0001F494',
     'Support after a breakup or the end of a relationship.'),
    ('Relationships', 'Marriage Support', '\U0001F491',
     'For couples and spouses working through the ups and downs of marriage.'),
    ('Relationships', 'Relationship Advice', '\u2764\ufe0f',
     'Talk through dating, communication and boundaries.'),
    ('Relationships', 'Friendship & Social Life', '\U0001F91D',
     'Making and keeping friendships, and dealing with loneliness.'),

    ('Life Challenges', 'Career Stress', '\U0001F4BC',
     'Work pressure, job loss and finding your direction.'),
    ('Life Challenges', 'Grief & Loss', '\U0001F54A\ufe0f',
     'A gentle space for people mourning someone or something they lost.'),
    ('Life Challenges', 'Parenting Support', '\U0001F468\u200d\U0001F469\u200d\U0001F466',
     'Parents sharing the challenges and joys of raising children.'),

    ('Disability Support', 'Visual Disability', '\U0001F441\ufe0f',
     'For people living with visual disability, and those who support them.'),
    ('Disability Support', 'Hearing Disability', '\U0001F442',
     'For people who are deaf or hard of hearing, and their families.'),
    ('Disability Support', 'Speech & Communication', '\U0001F5E3\ufe0f',
     'For people with speech and communication challenges.'),
    ('Disability Support', 'Physical Disability', '\u267F',
     'For people living with physical disability, and their caregivers.'),
    ('Disability Support', 'Intellectual Disability', '\U0001F9E0',
     'For families and carers of people with intellectual disability.'),
    ('Disability Support', 'Learning Disability', '\U0001F4DA',
     'Support for learners and parents dealing with learning difficulties.'),

    ('Community Support', 'Gender-Based Violence', '\U0001F6E1\ufe0f',
     'Support for survivors. If you are in danger, call 999, 112 or 1195.'),
    ('Community Support', 'Female Genital Mutilation', '\u2695\ufe0f',
     'Support and information for survivors and for families.'),
    ('Community Support', 'Trauma Recovery', '\U0001F305',
     'Healing after traumatic experiences, at your own pace.'),
]


class Command(BaseCommand):
    help = (
        'Creates the default journal categories and support circles. '
        'Safe to run many times: it only adds what is missing.'
    )

    def handle(self, *args, **options):
        new_categories = 0

        for name, description, icon in JOURNAL_CATEGORIES:
            _, created = JournalCategory.objects.get_or_create(
                name=name,
                defaults={'description': description, 'icon': icon},
            )
            new_categories += int(created)

        new_circles = 0

        for category, name, icon, description in SUPPORT_CIRCLES:
            if not SupportCircle.objects.filter(name=name).exists():
                SupportCircle.objects.create(
                    name=name,
                    category=category,
                    icon=icon,
                    description=description,
                    is_active=True,
                )
                new_circles += 1

        self.stdout.write(
            f'Journal categories added: {new_categories}. '
            f'Support circles added: {new_circles}.'
        )