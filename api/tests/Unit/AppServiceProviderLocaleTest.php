<?php

namespace Tests\Unit;

use Fleetbase\Models\Setting;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Choosing a language reaches the user the console starts from: a reload shows the new language,
 * not the one in the cached copy of the user.
 */
class AppServiceProviderLocaleTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['database.default' => 'mysql', 'database.connections.mysql' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('mysql');
        Schema::connection('mysql')->create('users', function (Blueprint $table) {
            $table->increments('id');
            $table->string('uuid');
            $table->softDeletes();
            $table->timestamps();
        });
        DB::connection('mysql')->table('users')->insert(['uuid' => 'user-1', 'updated_at' => '2020-01-01 00:00:00']);
    }

    private function saved(string $key): string
    {
        $setting = new Setting();
        $setting->setRawAttributes(['key' => $key, 'value' => '"ru-ru"']);
        Event::dispatch('eloquent.saved: ' . Setting::class, [$setting]);

        return DB::connection('mysql')->table('users')->value('updated_at');
    }

    public function test_a_new_language_makes_the_cached_user_stale(): void
    {
        $this->assertGreaterThan('2026-01-01', $this->saved('user.user-1.locale'));
    }

    public function test_other_settings_and_unknown_users_change_nothing(): void
    {
        foreach (['user.user-1.theme', 'company.user-1.locale', 'user.nobody.locale'] as $key) {
            $this->assertStringStartsWith('2020-01-01', $this->saved($key), $key);
        }
    }
}
