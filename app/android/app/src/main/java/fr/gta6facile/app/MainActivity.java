package fr.gta6facile.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ContenuPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
