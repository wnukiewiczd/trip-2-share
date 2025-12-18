from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('backend', '0017_add_verified_to_users'),
    ]

    operations = [
        # Rename nickname to name
        migrations.RenameField(
            model_name='member',
            old_name='nickname',
            new_name='name',
        ),
        # Remove first_name field
        migrations.RemoveField(
            model_name='member',
            name='first_name',
        ),
        # Remove last_name field
        migrations.RemoveField(
            model_name='member',
            name='last_name',
        ),
    ]
